import express from 'express';

const app = express();
const PORT = 3000;

// Middleware to parse JSON request bodies
app.use(express.json());

// Initial in-memory array of events (Part A)
let events = [
  {
    id: 1,
    name: "Web Dev Bootcamp",
    club: "Coding Club",
    category: "Technical",
    fee: 200,
    seatsLeft: 30
  },
  {
    id: 2,
    name: "Photography Walk",
    club: "Photo Club",
    category: "Cultural",
    fee: 100,
    seatsLeft: 15
  },
  {
    id: 3,
    name: "24-Hour Hackathon",
    club: "Coding Club",
    category: "Technical",
    fee: 300,
    seatsLeft: 12
  }
];

// ==========================================
// Q1. HTML Responses
// ==========================================

app.get('/', (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>College Cultural Fest</title>
    </head>
    <body>
      <h1>Welcome to the College Cultural Fest 2026!</h1>
      <p>Explore our exciting events, workshops, and competitions. Use our API to view events and register your seat.</p>
      <p>Check out the <a href="/rules">Event Rules</a>.</p>
    </body>
    </html>
  `);
});

app.get('/rules', (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Event Rules</title>
    </head>
    <body>
      <h1>Event Rules</h1>
      <ul>
        <li>All participants must carry a valid college ID card for entry.</li>
        <li>Registrations are non-refundable and seats are allocated on a first-come, first-served basis.</li>
        <li>Participants must report to the event venue at least 15 minutes before the scheduled start time.</li>
      </ul>
      <p><a href="/">Back to Home</a></p>
    </body>
    </html>
  `);
});

// ==========================================
// Q2. JSON Responses
// ==========================================

// GET /events - returns all events
app.get('/events', (req, res) => {
  res.status(200).json(events);
});

// GET /events/:id - returns one event by id
app.get('/events/:id', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const event = events.find((e) => e.id === eventId);

  if (!event) {
    return res.status(404).json({ message: `Event with id ${eventId} not found.` });
  }

  res.status(200).json(event);
});

// ==========================================
// Q3. Add, Update, Delete & Register Events
// ==========================================

// POST /events - Add a new event
app.post('/events', (req, res) => {
  const { id, name, club, category, fee, seatsLeft } = req.body;

  // Validate required fields
  if (
    id === undefined ||
    !name ||
    !club ||
    !category ||
    fee === undefined ||
    seatsLeft === undefined
  ) {
    return res.status(400).json({
      message: "All fields (id, name, club, category, fee, seatsLeft) are required."
    });
  }

  // Validate fee is a positive number
  if (typeof fee !== 'number' || fee <= 0) {
    return res.status(400).json({
      message: "Fee must be a positive number."
    });
  }

  // Check if id already exists
  const existingEvent = events.find((e) => e.id === id);
  if (existingEvent) {
    return res.status(409).json({
      message: `Event with id ${id} already exists.`
    });
  }

  const newEvent = { id, name, club, category, fee, seatsLeft };
  events.push(newEvent);

  res.status(201).json({
    message: "Event added successfully",
    event: newEvent
  });
});

// PUT /events/:id - Update event details without changing id
app.put('/events/:id', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const eventIndex = events.findIndex((e) => e.id === eventId);

  if (eventIndex === -1) {
    return res.status(404).json({ message: `Event with id ${eventId} not found.` });
  }

  const { name, club, category, fee, seatsLeft } = req.body;
  const existingEvent = events[eventIndex];

  // Validate fee if provided
  if (fee !== undefined && (typeof fee !== 'number' || fee <= 0)) {
    return res.status(400).json({ message: "Fee must be a positive number." });
  }

  // Update allowed fields without changing id
  events[eventIndex] = {
    ...existingEvent,
    ...(name !== undefined && { name }),
    ...(club !== undefined && { club }),
    ...(category !== undefined && { category }),
    ...(fee !== undefined && { fee }),
    ...(seatsLeft !== undefined && { seatsLeft })
  };

  res.status(200).json({
    message: "Event updated successfully",
    event: events[eventIndex]
  });
});

// DELETE /events/:id - Delete an event
app.delete('/events/:id', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const eventIndex = events.findIndex((e) => e.id === eventId);

  if (eventIndex === -1) {
    return res.status(404).json({ message: `Event with id ${eventId} not found.` });
  }

  const deletedEvent = events.splice(eventIndex, 1)[0];

  res.status(200).json({
    message: "Event deleted successfully",
    event: deletedEvent
  });
});

// POST /events/:id/register - Register one student
app.post('/events/:id/register', (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const event = events.find((e) => e.id === eventId);

  if (!event) {
    return res.status(404).json({ message: `Event with id ${eventId} not found.` });
  }

  if (event.seatsLeft <= 0) {
    return res.status(400).json({ message: "No seats left for this event." });
  }

  event.seatsLeft -= 1;

  res.status(200).json({
    message: "Registration successful",
    event
  });
});

// ==========================================
// Q4. Error Handling
// ==========================================

// Handle unknown routes (404)
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found.`
  });
});

// Error-handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: "Invalid JSON payload in request body."
    });
  }

  console.error(err.stack);
  res.status(500).json({
    message: "Internal server error."
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
