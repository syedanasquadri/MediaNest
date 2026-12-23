import request from "supertest";
import { createApp, type AppOptions } from "../../src/app";

export function api(options: AppOptions = { authAttemptLimit: 1000 }) {
    return request(createApp(options));
}

/** Signs up and signs in, returning the token. */
export async function signedIn(client: ReturnType<typeof api>, username: string, password = "correct-horse") {
    await client.post("/api/v1/signup").send({ username, password }).expect(200);
    const res = await client.post("/api/v1/signin").send({ username, password }).expect(200);
    return res.body.token as string;
}
