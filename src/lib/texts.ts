/** Default texts. The database holds only the ones an Admin changed. */
export const TEXTS = {
  "landing.title": "See your doctor without the wait",
  "landing.intro": "Book a time that suits you, follow the queue on your phone, and come in when it is nearly your turn.",
  "landing.button": "Book a visit",
  "landing.oneTitle": "A time that is really yours",
  "landing.oneText": "Every slot is held for one person. If your doctor becomes unavailable, we write to you and you choose a new time.",
  "landing.twoTitle": "Your place in the queue, live",
  "landing.twoText": "See your serial, who is with the doctor now and how long the wait is likely to be.",
  "landing.threeTitle": "One record in every branch",
  "landing.threeText": "Your visits stay together, whichever branch you go to.",
  "login.title": "Less waiting, better care",
  "login.intro": "Log in to manage your visits, or to run your day at the clinic.",
  "login.button": "Log in",
  "menu.dashboard": "Dashboard",
  "menu.queue": "Live queue",
  "menu.appointments": "Appointments",
  "menu.patients": "Patients",
  "menu.schedule": "Schedules",
  "menu.users": "Users",
  "menu.activity": "Activity log",
  "menu.branding": "Branding",
  "footer.text": "In an emergency, call your local emergency number. Do not wait for a visit.",
} as const;

export type TextKey = keyof typeof TEXTS;
