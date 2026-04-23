const MessageConstant = require("../constant/MessageConstant");
const { formatStatus } = require("../helper/DataHelper");
const TicketRepository = require("../repository/TicketRepository");
const {
    InvalidRequestException,
    NotFoundException,
} = require("../utils/Exception");
const ExcelJS = require("exceljs");

class TicketService {
    async addTicket(data) {
        try {
            if (!data)
                throw new InvalidRequestException(
                    MessageConstant.INVALID_REQUEST_DESCRIPTION,
                );
            const result = await TicketRepository.addTicket(data);
            return { success: true, body: result.dataValues };
        } catch (error) {
            throw error;
        }
    }

    async getTicketByUserId(userId) {
        try {
            if (!userId)
                throw new InvalidRequestException(
                    MessageConstant.INVALID_REQUEST_DESCRIPTION,
                );
            const result = await TicketRepository.getTicketByUserId(userId);
            if (!result)
                throw new NotFoundException(MessageConstant.NO_DATA_FOUND);
            return { success: true, body: result };
        } catch (error) {
            throw error;
        }
    }

    async getTicketById(id) {
        try {
            if (!id) {
                throw new InvalidRequestException(MessageConstant.INVALID_REQUEST)
            }
            return await TicketRepository.getTicketById(id)
        }
        catch (err) {
            throw err
        }
    }

    async updateTicketById(id, data) {
        try {
            if (!id || !data)
                throw new InvalidRequestException(
                    MessageConstant.INVALID_REQUEST_DESCRIPTION,
                );
            const [, updatedResult] = await TicketRepository.updateTicketById(
                id,
                data,
            );
            return { success: true, body: updatedResult?.[0] || null };
        } catch (error) {
            throw error;
        }
    }

    async deleteTicketById(id) {
        try {
            if (!id)
                throw new InvalidRequestException(
                    MessageConstant.INVALID_REQUEST_DESCRIPTION,
                );
            const result = await TicketRepository.deleteTicketById(id);
            if (!result?.[0]) {
                throw new NotFoundException(MessageConstant.NO_DATA_FOUND);
            }
            return { success: true, body: result };
        } catch (error) {
            throw error;
        }
    }

    async getAllTicket() {
        try {
            const result = await TicketRepository.getAllTicket();
            return { success: true, body: result };
        } catch (error) {
            throw error;
        }
    }

    async getTicketListByFilterSort(req) {
        try {
            if (!req || !req?.filter)
                throw new InvalidRequestException(
                    MessageConstant.INVALID_REQUEST_DESCRIPTION,
                );
            const result = await TicketRepository.getTicketListByFilterSort(
                req?.filter,
                req?.sort,
                req?.page,
            );
            return { success: true, body: result };
        } catch (error) {
            throw error;
        }
    }

    async getBookedSeatsByEventId(eventId) {
        if (!eventId) {
            throw new InvalidRequestException("Event ID required");
        }

        const seats = await TicketRepository.getBookedSeatsByEventId(eventId);
        return { success: true, body: seats };
    }

    /**
     * UPDATED: exportExcelTickets
     * Fixed to use 'event' alias to match TicketRepository
     */
    async exportExcelTickets(req) {
        if (!req || !req?.filter)
            throw new InvalidRequestException(
                MessageConstant.INVALID_REQUEST_DESCRIPTION,
            );

        // Fetch data using the filter and sort
        const tickets = await TicketRepository.getTicketListByFilterSort(
            { ...req?.filter, isSkipPagination: true },
            req?.sort,
            req?.page,
        );

        if (!tickets || !tickets.length) {
            throw new NotFoundException(MessageConstant.TICKET_NOT_FOUND);
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("TrainTickets");

        // Define headers matching the train trip system
        worksheet.columns = [
            { header: "Sr No.", width: 8 },
            { header: "Passenger Name", width: 20 },
            { header: "Train Name", width: 25 },
            { header: "Route", width: 30 },
            { header: "Departure Date", width: 18 },
            { header: "Booked Seats", width: 20 },
            { header: "Status", width: 15 },
        ];

        const naValue = "N/A";

        tickets?.forEach((ticket, index) => {
            const ticketData = ticket?.dataValues || ticket;
            
            // CORRECTED: Accessing data through the 'event' alias
            const eventData = ticketData?.event || {}; 

            worksheet.addRow([
                index + 1,
                ticketData?.user?.name || naValue,
                eventData?.trainName || naValue, //
                eventData?.originCity && eventData?.destinationCity 
                    ? `${eventData.originCity} -> ${eventData.destinationCity}` 
                    : naValue, //
                eventData?.departureDate || naValue, //
                (ticketData?.seats && Array.isArray(ticketData?.seats))
                    ? ticketData?.seats?.join(", ")
                    : naValue,
                formatStatus(eventData?.status, naValue), //
            ]);
        });

        worksheet.getRow(1).font = { bold: true };
        return workbook.xlsx.writeBuffer();
    }
}

module.exports = new TicketService();