import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const members = [
  {
    firstName: "Alice",
    lastName: "Tan",
    email: "alice.tan@example.com",
    phone: "0411111111",
    pronoun: "she/her",
    dob: new Date("1995-03-12"),
    street: "Maple St 12",
    postcode: "2000",
    place: "Sydney",
    country: "Australia",
    level: "ADVANCED",
    status: "ACTIVE",
    paymentStatus: "PAID",
    paidAt: new Date("2026-01-10"),
    socialMediaConsent: true,
  },
  {
    firstName: "Bob",
    lastName: "Nguyen",
    email: "bob.nguyen@example.com",
    phone: "0422222222",
    pronoun: "he/him",
    dob: new Date("1990-07-24"),
    street: "Oak Ave 5",
    postcode: "3000",
    place: "Melbourne",
    country: "Australia",
    level: "INTERMEDIATE",
    status: "ACTIVE",
    paymentStatus: "PAID",
    paidAt: new Date("2026-01-15"),
    socialMediaConsent: true,
  },
  {
    firstName: "Carol",
    lastName: "Smith",
    email: "carol.smith@example.com",
    phone: "0433333333",
    pronoun: "she/her",
    dob: new Date("2000-11-03"),
    street: "Pine Rd 88",
    postcode: "4000",
    place: "Brisbane",
    country: "Australia",
    level: "BEGINNER",
    status: "ACTIVE",
    paymentStatus: "UNPAID",
    paidAt: null,
    socialMediaConsent: false,
  },
  {
    firstName: "David",
    lastName: "Lee",
    email: "david.lee@example.com",
    phone: "0444444444",
    pronoun: "he/him",
    dob: new Date("1988-05-19"),
    street: "Cedar Ln 3",
    postcode: "6000",
    place: "Perth",
    country: "Australia",
    level: "ADVANCED",
    status: "INACTIVE",
    paymentStatus: "OVERDUE",
    paidAt: null,
    socialMediaConsent: false,
  },
  {
    firstName: "Eva",
    lastName: "Martinez",
    email: "eva.martinez@example.com",
    phone: "0455555555",
    pronoun: "she/her",
    dob: new Date("1998-09-30"),
    street: "Birch Blvd 21",
    postcode: "5000",
    place: "Adelaide",
    country: "Australia",
    level: "INTERMEDIATE",
    status: "PENDING",
    paymentStatus: "UNPAID",
    paidAt: null,
    socialMediaConsent: true,
  },
  {
    firstName: "Frank",
    lastName: "Wong",
    email: "frank.wong@example.com",
    phone: "0466666666",
    pronoun: "he/him",
    dob: new Date("1993-02-14"),
    street: "Willow Way 7",
    postcode: "2010",
    place: "Sydney",
    country: "Australia",
    level: "BEGINNER",
    status: "WAITLIST",
    paymentStatus: "UNPAID",
    paidAt: null,
    socialMediaConsent: false,
  },
  {
    firstName: "Grace",
    lastName: "Kim",
    email: "grace.kim@example.com",
    phone: "0477777777",
    pronoun: "she/her",
    dob: new Date("2002-06-08"),
    street: "Elm St 15",
    postcode: "3001",
    place: "Melbourne",
    country: "Australia",
    level: "BEGINNER",
    status: "TRYOUT",
    paymentStatus: "UNPAID",
    paidAt: null,
    socialMediaConsent: true,
  },
  {
    firstName: "Henry",
    lastName: "Patel",
    email: "henry.patel@example.com",
    phone: "0488888888",
    pronoun: "he/him",
    dob: new Date("1985-12-25"),
    street: "Ash Ct 99",
    postcode: "4001",
    place: "Brisbane",
    country: "Australia",
    level: "ADVANCED",
    status: "ACTIVE",
    paymentStatus: "EXEMPT",
    paidAt: null,
    socialMediaConsent: true,
  },
  {
    firstName: "Irene",
    lastName: "Chen",
    email: "irene.chen@example.com",
    phone: "0499999999",
    pronoun: "she/her",
    dob: new Date("1997-04-17"),
    street: "Spruce Dr 42",
    postcode: "2001",
    place: "Sydney",
    country: "Australia",
    level: "HIGH_INTERMEDIATE",
    status: "ACTIVE",
    paymentStatus: "PAID",
    paidAt: new Date("2026-02-01"),
    socialMediaConsent: true,
  },
  {
    firstName: "James",
    lastName: "Brown",
    email: "james.brown@example.com",
    phone: "0400000000",
    pronoun: "he/him",
    dob: new Date("1992-08-20"),
    street: null,
    postcode: null,
    place: null,
    country: null,
    level: "BEGINNER",
    status: "PENDING",
    paymentStatus: "UNPAID",
    paidAt: null,
    socialMediaConsent: false,
  },
] as const;

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@shuttlebase.com";
const adminPassword = process.env.SEED_ADMIN_PASSWORD;

if (!adminPassword) {
  throw new Error("SEED_ADMIN_PASSWORD env var is required to run seed");
}

const passwordHash = await bcrypt.hash(adminPassword, 10);

const admins = [{ email: adminEmail, passwordHash }] as const;

async function main() {
  await prisma.member.deleteMany();

  for (const data of members) {
    await prisma.member.create({ data });
  }

  console.log(`Seeded ${members.length} members.`);

  await prisma.admin.deleteMany();

  for (const data of admins) {
    await prisma.admin.create({ data });
  }

  console.log(`Seeded ${admins.length} admins.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
