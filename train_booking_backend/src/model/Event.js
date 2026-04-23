const { DataTypes } = require("sequelize");
const db = require("../config/db");
const { SEQUELIZE_CURRENT_TIMESTAMP } = require("../helper/SqlHelper");

const Event = db.define("events", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    trainName: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    price: {
        type: DataTypes.DOUBLE,
        allowNull: false,
        defaultValue: 0
    },
    originCity: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    destinationCity: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    departureDate: {
        type: DataTypes.DATE,
        allowNull: false
    },
    arrivalTime: {
        type: DataTypes.TIME,
        allowNull: true // Set to true to avoid errors with your existing data
    },
    seatCapacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    bookedSeats: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    status: {
        type: DataTypes.ENUM('LAUNCHED', 'CANCELLED', 'CONFIRMED', 'PENDING'),
        allowNull: true,
        defaultValue: 'PENDING'
    },
    active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    softDelete: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: SEQUELIZE_CURRENT_TIMESTAMP
    },
    updatedAt: {
        type: DataTypes.DATE,
        defaultValue: SEQUELIZE_CURRENT_TIMESTAMP
    }
},
    { tableName: "events" }
);

module.exports = Event;