const getStatus = (departureDate, departureTime = "00:00") => {
  if (!departureDate) return "N/A";

  // Build local datetime safely
  const dateOnly = departureDate.split("T")[0];
  const eventStart = new Date(`${dateOnly}T${departureTime}`);

  if (isNaN(eventStart.getTime())) return "N/A";

  const now = new Date();

  // End of the same day (local)
  const eventEnd = new Date(eventStart);
  eventEnd.setHours(23, 59, 59, 999);

  if (now < eventStart) return "UPCOMING";
  if (now >= eventStart && now <= eventEnd) return "LIVE";
  return "COMPLETED";
};

export default getStatus;
