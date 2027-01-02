import "server-only";
export { getPage, listPageLinks, insertPendingPage, getEditablePage, saveOwnedPage, pageOrigin } from "./server/repository.ts";
export {pageFormsEnabled,workingPage} from "./server/flags.ts";
export async function publicForm(...args:Parameters<typeof import("./server/forms.ts").publicForm>){return (await import("./server/forms.ts")).publicForm(...args);}
export async function editorForm(...args:Parameters<typeof import("./server/forms.ts").editorForm>){return (await import("./server/forms.ts")).editorForm(...args);}
export async function savePageAndForm(...args:Parameters<typeof import("./server/forms.ts").savePageAndForm>){return (await import("./server/forms.ts")).savePageAndForm(...args);}
export async function prepareConfirmation(...args:Parameters<typeof import("./server/forms.ts").prepareConfirmation>){return (await import("./server/forms.ts")).prepareConfirmation(...args);}
export async function sendFormConfirmation(...args:Parameters<typeof import("./server/forms.ts").sendFormConfirmation>){return (await import("./server/forms.ts")).sendFormConfirmation(...args);}
export async function submitRequest(...args:Parameters<typeof import("./server/forms.ts").submitRequest>){return (await import("./server/forms.ts")).submitRequest(...args);}
export async function confirmationInfo(...args:Parameters<typeof import("./server/forms.ts").confirmationInfo>){return (await import("./server/forms.ts")).confirmationInfo(...args);}
export async function confirmAddress(...args:Parameters<typeof import("./server/forms.ts").confirmAddress>){return (await import("./server/forms.ts")).confirmAddress(...args);}
export async function requestNav(...args:Parameters<typeof import("./server/requests.ts").requestNav>){return (await import("./server/requests.ts")).requestNav(...args);}
export async function listRequests(...args:Parameters<typeof import("./server/requests.ts").listRequests>){return (await import("./server/requests.ts")).listRequests(...args);}
export async function exportRequests(...args:Parameters<typeof import("./server/requests.ts").exportRequests>){return (await import("./server/requests.ts")).exportRequests(...args);}
export async function readRequest(...args:Parameters<typeof import("./server/requests.ts").readRequest>){return (await import("./server/requests.ts")).readRequest(...args);}
export async function changeRequest(...args:Parameters<typeof import("./server/requests.ts").changeRequest>){return (await import("./server/requests.ts")).changeRequest(...args);}
export async function firstEditablePage(...args:Parameters<typeof import("./server/requests.ts").firstEditablePage>){return (await import("./server/requests.ts")).firstEditablePage(...args);}
export async function deliverRequest(...args:Parameters<typeof import("./server/requests.ts").deliverRequest>){await Promise.allSettled([(await import("./server/requests.ts")).deliverRequest(...args),(await import("@/modules/connections/server")).deliverConnections(args[0])]);}
export async function retryPageDeliveries(...args:Parameters<typeof import("./server/requests.ts").retryPageDeliveries>){return (await import("./server/requests.ts")).retryPageDeliveries(...args);}
export async function cleanPageRequests(...args:Parameters<typeof import("./server/requests.ts").cleanPageRequests>){return (await import("./server/requests.ts")).cleanPageRequests(...args);}
export async function editorBooking(...args:Parameters<typeof import("./server/booking.ts").editorBooking>){return (await import("./server/booking.ts")).editorBooking(...args);}
export async function publicBooking(...args:Parameters<typeof import("./server/booking.ts").publicBooking>){return (await import("./server/booking.ts")).publicBooking(...args);}
export async function savePageAndBooking(...args:Parameters<typeof import("./server/booking.ts").savePageAndBooking>){return (await import("./server/booking.ts")).savePageAndBooking(...args);}

export {bookingWhen,bookingIcs,bookingGoogleUrl} from "./domain/booking-visit.ts";
export {bookingStamp} from "./server/booking-stamp.ts";
export async function bookingContext(...args:Parameters<typeof import("./server/calendar-booking.ts").bookingContext>){return (await import("./server/calendar-booking.ts")).bookingContext(...args);}
export async function bookingMail(...args:Parameters<typeof import("./server/calendar-booking.ts").bookingMail>){return (await import("./server/calendar-booking.ts")).bookingMail(...args);}
export async function availableSlots(...args:Parameters<typeof import("./server/calendar-booking.ts").availableSlots>){return (await import("./server/calendar-booking.ts")).availableSlots(...args);}
export async function makeBooking(...args:Parameters<typeof import("./server/calendar-booking.ts").makeBooking>){return (await import("./server/calendar-booking.ts")).makeBooking(...args);}
export async function bookingByToken(...args:Parameters<typeof import("./server/calendar-booking.ts").bookingByToken>){return (await import("./server/calendar-booking.ts")).bookingByToken(...args);}
export async function cancelBooking(...args:Parameters<typeof import("./server/calendar-booking.ts").cancelBooking>){return (await import("./server/calendar-booking.ts")).cancelBooking(...args);}
export async function bookingSlug(...args:Parameters<typeof import("./server/calendar-booking.ts").bookingSlug>){return (await import("./server/calendar-booking.ts")).bookingSlug(...args);}
export async function listPageBookings(...args:Parameters<typeof import("./server/calendar-booking.ts").listPageBookings>){return (await import("./server/calendar-booking.ts")).listPageBookings(...args);}
export async function cleanCalendarBookings(...args:Parameters<typeof import("./server/calendar-booking.ts").cleanCalendarBookings>){return (await import("./server/calendar-booking.ts")).cleanCalendarBookings(...args);}
export async function nextPageBooking(...args:Parameters<typeof import("./server/calendar-booking.ts").nextPageBooking>){return (await import("./server/calendar-booking.ts")).nextPageBooking(...args);}
export async function exportPageBookings(...args:Parameters<typeof import("./server/calendar-booking.ts").exportPageBookings>){return (await import("./server/calendar-booking.ts")).exportPageBookings(...args);}

export async function pagePurposeSettings(...args:Parameters<typeof import("./server/purpose.ts").pagePurposeSettings>){return (await import("./server/purpose.ts")).pagePurposeSettings(...args);}
export async function publicPayment(...args:Parameters<typeof import("./server/purpose.ts").publicPayment>){return (await import("./server/purpose.ts")).publicPayment(...args);}
export async function pageDestinationLinks(...args:Parameters<typeof import("./server/purpose.ts").pageDestinationLinks>){return (await import("./server/purpose.ts")).pageDestinationLinks(...args);}
