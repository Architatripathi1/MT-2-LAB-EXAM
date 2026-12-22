// ==========================================
// Setup: Switch to eventsDB and seed data
// ==========================================
use('eventsDB');

db.events.insertMany([
  { id: 1, name: "Web Dev Bootcamp", club: "Coding Club", category: "Technical", fee: 200, seatsLeft: 30 },
  { id: 2, name: "Photography Walk", club: "Photo Club", category: "Cultural", fee: 100, seatsLeft: 0 },
  { id: 3, name: "24-Hour Hackathon", club: "Coding Club", category: "Technical", fee: 300, seatsLeft: 12 },
  { id: 4, name: "Classical Dance Night", club: "Dance Club", category: "Cultural", fee: 150, seatsLeft: 40 },
  { id: 5, name: "Startup Pitch", club: "E-Cell", category: "Business", fee: 250, seatsLeft: 8 },
  { id: 6, name: "Quiz Mania", club: "Quiz Club", category: "General", fee: 50, seatsLeft: 0 }
]);

// ==========================================
// Q5. New event
// Insert a new Technical event (id 7) and display all Technical events.
// ==========================================
db.events.insertOne({
  id: 7,
  name: "AI Workshop",
  club: "Coding Club",
  category: "Technical",
  fee: 180,
  seatsLeft: 25
});

db.events.find({ category: "Technical" });

// ==========================================
// Q6. Fee search
// Display only the name and fee of events with fee from 100 to 250 (inclusive).
// ==========================================
db.events.find(
  { fee: { $gte: 100, $lte: 250 } },
  { _id: 0, name: 1, fee: 1 }
);

// ==========================================
// Q7. Open registrations
// List Technical and Business events with at least one seat left, sorted by fee low to high.
// ==========================================
db.events.find({
  category: { $in: ["Technical", "Business"] },
  seatsLeft: { $gte: 1 }
}).sort({ fee: 1 });

// ==========================================
// Q8. Fee revision
// Increase fee of every Cultural event by 25.
// Add tag "featured" to event with id 1 without duplicates.
// ==========================================
db.events.updateMany(
  { category: "Cultural" },
  { $inc: { fee: 25 } }
);

db.events.updateOne(
  { id: 1 },
  { $addToSet: { tags: "featured" } }
);

// ==========================================
// Q9. End-of-day registration update
// Single bulkWrite() call performing operations in order:
// 1. Insert an event with id 8.
// 2. Reduce seatsLeft of event 4 by 5.
// 3. Set fee of event 12 to 120 (upsert if it does not exist).
// 4. Delete all events with zero seatsLeft.
// ==========================================
db.events.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Robotics Challenge",
        club: "Robotics Club",
        category: "Technical",
        fee: 220,
        seatsLeft: 20
      }
    }
  },
  {
    updateOne: {
      filter: { id: 4 },
      update: { $inc: { seatsLeft: -5 } }
    }
  },
  {
    updateOne: {
      filter: { id: 12 },
      update: { $set: { fee: 120 } },
      upsert: true
    }
  },
  {
    deleteMany: {
      filter: { seatsLeft: 0 }
    }
  }
]);
