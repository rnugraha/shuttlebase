import bcrypt from "bcrypt";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../app";
import { prisma } from "../lib/prisma";

// Separate admin from members.test.ts so the two files can run in parallel
// without one file's cleanup deleting the other's user.
const ADMIN_EMAIL = "auth-test-admin@example.com";
const ADMIN_PASSWORD = "correct-horse-battery-staple";

const app = buildApp();
let adminId: number;

beforeAll(async () => {
	await app.ready();
	const admin = await prisma.admin.upsert({
		where: { email: ADMIN_EMAIL },
		update: { passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10) },
		create: {
			email: ADMIN_EMAIL,
			passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
		},
	});
	adminId = admin.id;
});

afterAll(async () => {
	await prisma.admin.deleteMany({ where: { email: ADMIN_EMAIL } });
	await app.close();
});

const login = (payload: unknown) =>
	app.inject({
		method: "POST",
		url: "/auth/login",
		payload: payload as object,
	});

const getMembers = (authorization?: string) =>
	app.inject({
		method: "GET",
		url: "/members",
		headers: authorization ? { authorization } : {},
	});

describe("POST /auth/login", () => {
	it("returns a JWT for valid credentials", async () => {
		const res = await login({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

		expect(res.statusCode).toBe(200);
		const { token } = res.json();
		expect(typeof token).toBe("string");

		const decoded = app.jwt.decode<{
			id: number;
			email: string;
			iat: number;
			exp: number;
		}>(token);
		expect(decoded).toMatchObject({ id: adminId, email: ADMIN_EMAIL });
	});

	it("issues tokens that expire after 7 days", async () => {
		const res = await login({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
		const decoded = app.jwt.decode<{ iat: number; exp: number }>(
			res.json().token,
		);

		expect(decoded?.exp && decoded.iat && decoded.exp - decoded.iat).toBe(
			7 * 24 * 60 * 60,
		);
	});

	it("never returns the password hash", async () => {
		const res = await login({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
		expect(res.body).not.toContain("passwordHash");
		expect(Object.keys(res.json())).toEqual(["token"]);
	});

	it("returns 401 for a wrong password", async () => {
		const res = await login({ email: ADMIN_EMAIL, password: "wrong-password" });

		expect(res.statusCode).toBe(401);
		expect(res.json()).toEqual({ message: "Invalid credentials" });
	});

	it("returns 401 for an unknown email", async () => {
		const res = await login({
			email: "nobody@example.com",
			password: ADMIN_PASSWORD,
		});

		expect(res.statusCode).toBe(401);
		expect(res.json()).toEqual({ message: "Invalid credentials" });
	});

	it("gives the same response for unknown email and wrong password", async () => {
		// Identical responses prevent an attacker from discovering which emails are admins.
		const unknown = await login({ email: "nobody@example.com", password: "x" });
		const wrong = await login({ email: ADMIN_EMAIL, password: "x" });

		expect(unknown.statusCode).toBe(wrong.statusCode);
		expect(unknown.json()).toEqual(wrong.json());
	});

	it("returns 400 with field errors for an invalid email", async () => {
		const res = await login({
			email: "not-an-email",
			password: ADMIN_PASSWORD,
		});

		expect(res.statusCode).toBe(400);
		const body = res.json();
		expect(body.message).toBe("Validation failed");
		expect(body.errors.email).toEqual(["Invalid email"]);
	});

	it("returns 400 when the password is empty", async () => {
		const res = await login({ email: ADMIN_EMAIL, password: "" });

		expect(res.statusCode).toBe(400);
		expect(res.json().errors.password).toEqual(["Password is required"]);
	});

	it("returns 400 for an empty body", async () => {
		const res = await login({});

		expect(res.statusCode).toBe(400);
		expect(Object.keys(res.json().errors).sort()).toEqual([
			"email",
			"password",
		]);
	});
});

describe("protected routes", () => {
	const signToken = (payload: object = { id: adminId, email: ADMIN_EMAIL }) =>
		app.jwt.sign(payload);

	it("accepts a valid token", async () => {
		const res = await getMembers(`Bearer ${signToken()}`);
		expect(res.statusCode).toBe(200);
	});

	it("accepts a token obtained from /auth/login", async () => {
		const { token } = (
			await login({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
		).json();
		const res = await getMembers(`Bearer ${token}`);
		expect(res.statusCode).toBe(200);
	});

	it("returns 401 without an Authorization header", async () => {
		const res = await getMembers();
		expect(res.statusCode).toBe(401);
		expect(res.json()).toEqual({ message: "Unauthorized" });
	});

	it("returns 401 for a malformed token", async () => {
		const res = await getMembers("Bearer not.a.jwt");
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for a non-Bearer scheme", async () => {
		const res = await getMembers(`Basic ${signToken()}`);
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for 'Bearer' with no token", async () => {
		const res = await getMembers("Bearer ");
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for a token with a tampered signature", async () => {
		const [header, payload, signature] = signToken().split(".");
		const flipped = (signature[0] === "A" ? "B" : "A") + signature.slice(1);

		const res = await getMembers(`Bearer ${header}.${payload}.${flipped}`);
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for a token with a tampered payload", async () => {
		const [header, , signature] = signToken().split(".");
		const forged = Buffer.from(
			JSON.stringify({ id: 999999, email: "attacker@example.com" }),
		).toString("base64url");

		const res = await getMembers(`Bearer ${header}.${forged}.${signature}`);
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for an unsigned (alg: none) token", async () => {
		const header = Buffer.from(
			JSON.stringify({ alg: "none", typ: "JWT" }),
		).toString("base64url");
		const payload = Buffer.from(
			JSON.stringify({ id: adminId, email: ADMIN_EMAIL }),
		).toString("base64url");

		const res = await getMembers(`Bearer ${header}.${payload}.`);
		expect(res.statusCode).toBe(401);
	});

	it("returns 401 for an expired token", async () => {
		const twoHoursAgo = Math.floor(Date.now() / 1000) - 2 * 60 * 60;
		const token = app.jwt.sign(
			{ id: adminId, email: ADMIN_EMAIL, iat: twoHoursAgo },
			{ expiresIn: "1h" },
		);

		// Sanity check that the token really is in the past.
		const decoded = app.jwt.decode<{ exp: number }>(token);
		expect(decoded?.exp).toBeLessThan(Date.now() / 1000);

		const res = await getMembers(`Bearer ${token}`);
		expect(res.statusCode).toBe(401);
	});
});
