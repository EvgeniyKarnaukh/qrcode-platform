/** Pages a scan shows instead of the destination (English source). Also bundled into the redirect Worker. */
const en = {
  notFound: {
    title: "QR code not found",
    text: "This code does not exist yet, or the link was typed with a mistake.",
  },
  tryAgain: {
    title: "One moment, please",
    text: "This QR code works, but we could not open it this second. Please scan again.",
  },
  paused: {
    title: "This QR code is paused",
    text: "For your safety this link is not opening right now. If you own this code, sign in to see why.",
  },
  notSetUp: {
    title: "This QR code is not set up",
    text: "The owner has not finished this code yet.",
  },
  wrongAddress: {
    title: "Nothing opens here",
    text: "This address only opens its own QR codes. Please scan the code again or check the link.",
  },
};
export default en;
