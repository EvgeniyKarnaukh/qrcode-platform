/** Team invites, code transfers and their emails (English source). */
const en = {
  inviteScreen: {
    "title": "Join the team",
    "leadAdmin": "{inviter} invites you to work on their QR codes as an admin.",
    "leadEditor": "{inviter} invites you to work on their QR codes as an editor.",
    "leadViewer": "{inviter} invites you to look at their QR codes and scans.",
    "join": "Join",
    "joinAs": "You join as {email}",
    "signIn": "Sign in to join",
    "joined": "You’re on the team."
  },
  transferScreen: {
    "title": "This code can be yours",
    "lead": "{sender} is giving you “{name}”. You decide where it opens, and it keeps working for life.",
    "signIn": "Sign in to accept"
  },
  linkScreen: {
    "expired": "This link no longer works"
  },

  roles: { owner: "Owner", admin: "Admin", editor: "Editor", viewer: "Viewer" },
  errors: {
    signedOut: "Your session ended. Sign in again.",
    notAllowed: "Your role in this account does not allow this.",
    noTeamPlan: "Teams are part of the Business and Agency plans.",
    noClientPlan: "Client workspaces are part of the Agency plan.",
    seatsFull: "All seats of your plan are in use. Remove a member or an open invite first.",
    clientsFull: "Your plan's client workspaces are all in use. Archive a client first.",
    badEmail: "Enter a valid email address.",
    badName: "Enter a name of 1 to 80 characters.",
    badRole: "Choose a role.",
    selfInvite: "That is your own email address.",
    alreadyMember: "This person is already on the team.",
    notFound: "We could not find that.",
    codeNotTransferable: "Only a working code of this account can be transferred.",
    failed: "Something went wrong. Please try again.",
  },
  invite: {
    metaTitle: "Join a team | Lifetime QR Code",
    wrongEmail: "This invite is for {email}, but you are signed in as {current}. Sign out and sign in with {email}.",
    invalid: "This invite link is no longer valid. Ask for a new one.",
    seatsFull: "All seats of this team are taken right now. Ask the person who invited you to free one.",
  },
  transfer: {
    metaTitle: "Receive a QR code | Lifetime QR Code",
    note: "Printed copies keep working during and after the transfer. Nothing changes for people who scan it.",
    accept: "Accept the code",
    accepted: "The code is now in your account.",
    wrongEmail: "This code is offered to {email}, but you are signed in as {current}. Sign out and sign in with {email}.",
    invalid: "This transfer link is no longer valid. Ask the sender for a new one.",
  },
  emails: {
    inviteSubject: "{inviter} invited you to their team on Lifetime QR Code",
    invitePreheader: "Accept within 7 days to work on their QR codes.",
    inviteHeading: "You are invited to a team",
    inviteIntro: "{inviter} invited you to work on their QR codes on Lifetime QR Code as {role}.",
    inviteCta: "Accept invite",
    inviteExpiry: "The link works for 7 days. Sign in with this email address ({email}) to accept.",
    transferSubject: "{sender} is giving you a QR code",
    transferPreheader: "Accept within 14 days and the code is yours for life.",
    transferHeading: "A permanent QR code for you",
    transferIntro: "{sender} wants to give you the code {shortLink}. Once you accept, it moves to your account and you can change where it leads.",
    transferCta: "Accept the code",
    transferExpiry: "The link works for 14 days. Sign in with this email address ({email}) to accept. Printed copies keep working.",
    ignore: "Not expecting this? You can ignore this email.",
  },
};
export default en;
