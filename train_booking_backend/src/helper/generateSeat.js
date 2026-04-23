// src/Helper/generateSeat.js

const generateSeats = (totalSeats, coach = "S1") => {
  const seats = [];

  // Real Indian Sleeper berth pattern (8 seats per bay)
  const berthPattern = ["LB", "MB", "UB", "LB", "MB", "UB", "SL", "SU"];

  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      seatNo: i,
      number: i.toString(),
      coach,
      berthType: berthPattern[(i - 1) % 8],
      status: "AVAILABLE", // AVAILABLE | BOOKED | LOCKED
    });
  }

  return seats;
};

export default generateSeats;
