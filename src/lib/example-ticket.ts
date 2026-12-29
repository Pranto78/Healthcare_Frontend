export interface Ticket {
  serial: number;
  seeing: number;
}

/** An invented place in a queue, for the picture on the login page. */
export function exampleTicket(): Ticket {
  const seeing = 3 + Math.floor(Math.random() * 25);
  return { seeing, serial: seeing + 2 + Math.floor(Math.random() * 4) };
}
