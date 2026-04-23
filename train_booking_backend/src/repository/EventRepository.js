const { Op, Sequelize } = require("sequelize");
const Event = require("../model/Event");
const { getPaginationResponse } = require("../utils/Response");
const Ticket = require("../model/Ticket");
const User = require("../model/User");

class EventRepository {
    addEvent = async (data) => {
        return await Event.create(data);
    };

    getEventById = async (id) => {
        return await Event.findOne({
            where: { id, softDelete: false },
            include: [
                {
                    model: Ticket,
                    as: "tickets",
                    include: [
                        {
                            model: User,
                            as: "user",
                            attributes: ["id", "name", "email"],
                        },
                    ]
                }
            ]
        });
    };

    updateEventById = async (id, data) => {
        return await Event.update(data, {
            where: { id },
            raw: true,
            returning: true,
        });
    };

    getAllEvent = async (isAdminEvent, isEventPage) => {
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const whereCondition = {
            softDelete: false,
            ...(isAdminEvent ? {} : { active: true }),
        };

        // Modified: Changed field 'date' to 'departureDate' to match schema
        if (!isAdminEvent) {
            whereCondition.departureDate = { [Sequelize.Op.gt]: now }; 
        }

        const apply24HoursFilter = isAdminEvent && !isEventPage;

        const timeCondition = apply24HoursFilter
            ? `AND t."createdAt" >= '${last24Hours.toISOString()}'`
            : "";

        const totalBookings = await Ticket.findOne({
            attributes: [
                [
                    Sequelize.literal(`COALESCE(SUM(json_array_length("seats")), 0)`),
                    "totalSeatsBooked",
                ],
            ],
            where: {
                softDelete: false,
                ...(apply24HoursFilter && {
                    createdAt: { [Sequelize.Op.gte]: last24Hours },
                }),
            },
            raw: true,
        });

        const totalRevenue = await Ticket.findOne({
            attributes: [
                [
                    Sequelize.literal(`COALESCE(SUM("price"), 0)`),
                    "totalRevenue",
                ],
            ],
            where: {
                softDelete: false,
                ...(apply24HoursFilter && {
                    createdAt: { [Sequelize.Op.gte]: last24Hours },
                }),
            },
            raw: true,
        });

        const events = await Event.findAll({
            where: whereCondition,
            attributes: {
                include: [
                    [
                        Sequelize.literal(`
                        (
                            SELECT COALESCE(JSON_AGG(t."seats"), '[]')
                            FROM tickets t
                            WHERE t."eventId" = events.id
                            AND t."softDelete" = false
                        )
                    `),
                        "allSeats",
                    ],
                    [
                        // Modified: Alias changed to 'bookedSeats' to fix the Progress Bar
                        Sequelize.literal(`
                        (
                            SELECT COALESCE(SUM(json_array_length(t."seats")), 0)
                            FROM tickets t
                            WHERE t."eventId" = events.id
                            AND t."softDelete" = false
                            ${timeCondition}
                        )
                    `),
                        "bookedSeats", 
                    ],
                    [
                        Sequelize.literal(`
                        (
                            SELECT COALESCE(SUM(json_array_length(t."seats")), 0)
                            FROM tickets t
                            WHERE t."eventId" = events.id
                            AND t."softDelete" = true
                            ${timeCondition}
                        )
                    `),
                        "cancelledCount",
                    ],
                    [
                        Sequelize.literal(`
                        (
                            SELECT COALESCE(SUM(t."price"), 0)
                            FROM tickets t
                            WHERE t."eventId" = events.id
                            AND t."softDelete" = false
                            ${timeCondition}
                        )
                    `),
                        "bookingRevenue",
                    ],
                ],
            },
            order: [["id", "ASC"]],
        });

        return {
            totalBookings: Number(totalBookings?.totalSeatsBooked || 0),
            totalRevenue: Number(totalRevenue?.totalRevenue || 0),
            events,
        };
    };

    deleteEventById = async (id) => {
        return await Event.update(
            { softDelete: true },
            {
                where: { id, softDelete: false },
            }
        );
    };

    getEventListByFilterSort = async (filter, sort, page) => {
        const whereClause = this.getWhereClause(filter);
        const { sortBy = "id", orderBy = "ASC" } = sort || {};
        const { pageNumber = 0, pageLimit = 10 } = page || {};
        const isSkipPagination = filter?.isSkipPagination || false;
        const events = await Event.findAndCountAll({
            where: whereClause,
            order: [[Sequelize.col(sortBy), orderBy]],
            ...(!isSkipPagination && {
                offset: pageNumber * pageLimit,
                limit: pageLimit,
            }),
        });
        if (isSkipPagination) return events?.rows || [];
        return getPaginationResponse(events, page);
    };

    getWhereClause = (criteria) => {
        const whereClause = {};
        const {
            ids,
            softDelete,
            statuses,
            inActive,
            startDate,
            endDate,
            month,
            year,
            search,
        } = criteria;
        whereClause.softDelete = softDelete != null ? softDelete : false;
        if (ids?.length) whereClause.id = ids;
        if (statuses?.length) whereClause.status = statuses;
        if (inActive != null) whereClause.active = inActive;
        whereClause[Op.and] = [];

        // Modified: References updated from 'date' to 'departureDate'
        if (month)
            whereClause[Op.and].push(
                Sequelize.literal(`EXTRACT(MONTH FROM "events"."departureDate") = ${month}`),
            );
        if (year)
            whereClause[Op.and].push(
                Sequelize.literal(`EXTRACT(YEAR FROM "events"."departureDate") = ${year}`),
            );

        if (startDate && endDate)
            whereClause[Op.and].push({
                departureDate: { [Op.between]: [startDate, endDate] },
            });
        else if (startDate)
            whereClause[Op.and].push({ departureDate: { [Op.gte]: startDate } });
        else if (endDate)
            whereClause[Op.and].push({ departureDate: { [Op.lte]: endDate } });

        if (search) {
            // Modified: References updated from 'title/description' to 'trainName/route'
            whereClause[Op.or] = [
                { trainName: { [Op.iLike]: `%${search}%` } },
                { originCity: { [Op.iLike]: `%${search}%` } },
                { destinationCity: { [Op.iLike]: `%${search}%` } },
            ];
        }
        return whereClause;
    };
}

module.exports = new EventRepository();