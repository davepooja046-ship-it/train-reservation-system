const express = require("express");
const router = express.Router();
const EventController = require("../controller/EventController");

// Updated JSON structure to match pgAdmin table columns
// {
//   "trainName": "Express 101",
//   "price": 499.99,
//   "originCity": "New York",
//   "destinationCity": "Washington",
//   "departureDate": "2026-01-15T10:30:00Z",
//   "seatCapacity": 100,
//   "bookedSeats": 0,
//   "status": "PENDING",
//   "active": true
// }

router.post("/", EventController.addEvent);
router.post("/list", EventController.getAllEvent);

// {
//   "filter": {
//     "ids": [1, 2, 3],
//     "inActive": true,
//     "startDate": "2026-01-01",
//     "endDate": "2026-01-31",
//     "month": 1,
//     "year": 2026,
//     "isSkipPagination": false
//   },
//   "sort": {
//     "sortBy": "departureDate",
//     "orderBy": "DESC"
//   },
//   "page": {
//     "pageNumber": 0,
//     "pageLimit": 10
//   }
// }

router.post("/filter", EventController.getEventListByFilterSort);
router.get("/:id", EventController.getEventById);
router.put("/:id", EventController.updateEventById);
router.delete("/:id", EventController.deleteEventById);

module.exports = router;