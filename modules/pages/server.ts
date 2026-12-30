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
