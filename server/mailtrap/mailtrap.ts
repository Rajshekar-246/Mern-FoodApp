import { MailtrapClient } from "mailtrap";

const TOKEN = "0b1426e915cd1d1e31b427ea8793c449";

export const client = new MailtrapClient({
  token: TOKEN,
});

export const sender = {
  email: "hello@demomailtrap.co",
  name: "Food App Restaurant",
};