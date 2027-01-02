const messages = {
  "visitor": {
    "service": "What would you like to book?",
    "minutes": {
      "one": "{count} minute",
      "other": "{count} minutes"
    },
    "day": "Choose a day",
    "time": "Choose a time",
    "later": "Later days",
    "earlier": "Earlier days",
    "zone": "Times in {zone}",
    "none": "No free times in these days.",
    "details": "Your details",
    "name": "Your name",
    "email": "Email",
    "book": "Book",
    "booking": "Booking…",
    "changeTime": "Change the time",
    "taken": "Someone has just booked this time. Please choose another one.",
    "failed": "The booking was not made. Please try again.",
    "tooMany": "There are already several bookings with this email address. Please contact {name}.",
    "notNow": "Online booking is not available right now. Please contact {name} directly.",
    "doneTitle": "You are booked",
    "doneText": "We sent the details to your email. You can change or cancel there.",
    "addCalendar": "Add to my calendar",
    "another": "Choose another time"
  },
  "manage": {
    "title": "Your booking",
    "cancel": "Cancel the booking",
    "ask": "Cancel this booking?",
    "keep": "Keep it",
    "cancelled": "Your booking is cancelled.",
    "past": "This booking can no longer be changed here."
  },
  "mailVisitor": {
    "subject": "Your booking at {name}: {when}",
    "manage": "Change or cancel",
    "cancelSubject": "Cancelled: {name}, {when}"
  },
  "mailOwner": {
    "subject": "New booking: {visitor}, {when}",
    "text": "It is already in your calendar.",
    "cancelSubject": "Booking cancelled: {visitor}, {when}",
    "brokenSubject": "Your calendar is no longer connected",
    "brokenText": "Nobody can book on your page until you connect it again. Existing bookings stay in your calendar."
  },
  "owner": {
    "ask1": "We see when you are busy",
    "ask1Hint": "Only the times, never what is in them. So nobody books a time that is taken",
    "ask2": "We add new bookings",
    "ask2Hint": "And remove them if they are cancelled",
    "ask3": "You can disconnect any time",
    "ask3Hint": "Bookings already made stay in your calendar",
    "calendar": "Calendar",
    "hours": "Working hours",
    "services": "Services",
    "addService": "Add a service",
    "serviceName": "Name of the service",
    "duration": "Length in minutes",
    "price": "Price, if you want to show it",
    "break": "Break between visits",
    "notice": "Book at least this long before",
    "ahead": "Book at most this far ahead",
    "next": "Next booking",
    "noNext": "No bookings yet.",
    "useCalendar": "Your calendar",
    "useLink": "A link",
    "moved": "If you move or delete a booking in your calendar, please tell the visitor yourself. We do not write to them then.",
    "broken": "Your calendar needs to be connected again.",
    "missing": {
      "calendar": "Choose a calendar.",
      "service": "Add at least one service.",
      "name": "Give every service a name.",
      "check": "Check the time zone, working hours and numbers."
    }
  }
};
export default messages;
