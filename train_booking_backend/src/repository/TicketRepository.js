const { Sequelize } = require("sequelize");
const Ticket = require("../model/Ticket");
const Event = require("../model/Event");
const User = require("../model/User");
const { getPaginationResponse } = require("../utils/Response");

class TicketRepository {
    addTicket = async (data) => {
        return await Ticket.create(data);
    };

    getTicketByUserId = async (userId) => {
        return await Ticket.findAll({
            where: { userId, softDelete: false },
            include: [
                {
                    model: Event,
                    as: "event",
                    attributes: ["id", "trainName", "departureDate", "originCity", "destinationCity"],
                },
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "name", "email"],
                },
            ],
            order: [["id", "ASC"]]
        });
    };

    updateTicketById = async (id, data) => {
        return await Ticket.update(data, {
            where: { id },
            raw: true,
            returning: true,
        });
    };

    getAllTicket = async () => {
        const today = new Date();
        return await Ticket.findAll({
            where: { softDelete: false },
            include: [
                {
                    model: Event, 
                    as: 'event', // Changed alias to match train system terminology
                    where: {
                        active: true,
                        departureDate: { [Sequelize.Op.gt]: today }
                    },
                    // Ensure all route data is included for admin/general lists
                    attributes: ["id", "trainName", "departureDate", "originCity", "destinationCity"],
                },
                { model: User, as: 'user' }
            ],
            order: [["id", "ASC"]]
        });
    };

    getTicketById = async (id) => {
        return await Ticket.findOne({
            where: { id, softDelete: false },
            include: [{ model: Event, as: "event" }]
        });
    };

    deleteTicketById = async (id) => {
        return await Ticket.update(
            { softDelete: true },
            {
                where: { id, softDelete: false },
            },
        );
    };

    getBookedSeatsByEventId = async (eventId) => {
        const tickets = await Ticket.findAll({
            where: { eventId, softDelete: false },
            attributes: ["seats"]
        });
        return tickets.flatMap(t => t.seats);
    };

    getTicketListByFilterSort = async (filter, sort, page) => {
        const whereClause = this.getWhereClause(filter);
        const { sortBy = "id", orderBy = "ASC" } = sort || {};
        const { pageNumber = 0, pageLimit = 10 } = page || {};
        const isSkipPagination = filter?.isSkipPagination || false;
        
        const tickets = await Ticket.findAndCountAll({
            where: whereClause,
            include: [
                { 
                    model: Event, 
                    as: "event",
                    attributes: ["id", "trainName", "departureDate", "originCity", "destinationCity","status"]
                },
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "name", "email"],
                },
            ],
            order: [[Sequelize.col(sortBy), orderBy]],
            ...(!isSkipPagination && {
                offset: pageNumber * pageLimit,
                limit: pageLimit,
            }),
        });
        
        if (isSkipPagination) return tickets?.rows || [];
        return getPaginationResponse(tickets, page);
    };

    getWhereClause = (criteria) => {
        const whereClause = {};
        const { ids, softDelete, eventIds, userIds } = criteria;
        whereClause.softDelete = softDelete != null ? softDelete : false;
        if (ids?.length) whereClause.id = ids;
        if (eventIds?.length) whereClause.eventId = eventIds;
        if (userIds?.length) whereClause.userId = userIds;
        return whereClause;
    };
}

module.exports = new TicketRepository();