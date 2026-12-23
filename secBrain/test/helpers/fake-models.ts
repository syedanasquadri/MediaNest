import mongoose from "mongoose";

/**
 * A tiny in-memory stand-in for the Mongoose models the routes use, so route tests run
 * without a database. It supports only the queries the routes make.
 */
type Doc = Record<string, unknown> & { _id: string };
type Filter = Record<string, unknown>;

function matches(doc: Doc, filter: Filter): boolean {
    return Object.entries(filter).every(([key, expected]) => {
        const actual = doc[key];
        if (expected && typeof expected === "object" && "$regex" in expected) {
            return (expected as { $regex: RegExp }).$regex.test(String(actual));
        }
        return String(actual) === String(expected);
    });
}

function query<T>(value: T) {
    const promise = Promise.resolve(value);
    return Object.assign(promise, { sort: () => promise, select: () => promise });
}

function fakeModel() {
    const docs: Doc[] = [];
    const withSave = (doc: Doc) => Object.assign(doc, { save: async () => doc });
    return {
        docs,
        reset: () => docs.splice(0),
        create: async (data: Filter) => {
            const doc = withSave({ _id: new mongoose.Types.ObjectId().toString(), ...data } as Doc);
            docs.push(doc);
            return doc;
        },
        exists: async (filter: Filter) => (docs.find((d) => matches(d, filter)) ? { _id: "x" } : null),
        findOne: (filter: Filter) => query(docs.find((d) => matches(d, filter)) ?? null),
        findById: (id: string) => query(docs.find((d) => d._id === String(id)) ?? null),
        find: (filter: Filter) => query(docs.filter((d) => matches(d, filter))),
        countDocuments: async (filter: Filter) => docs.filter((d) => matches(d, filter)).length,
        updateOne: async (filter: Filter, update: { $set: Filter }) => {
            const doc = docs.find((d) => matches(d, filter));
            if (doc) Object.assign(doc, update.$set);
            return { matchedCount: doc ? 1 : 0 };
        },
        deleteOne: async (filter: Filter) => {
            const i = docs.findIndex((d) => matches(d, filter));
            if (i >= 0) docs.splice(i, 1);
            return { deletedCount: i >= 0 ? 1 : 0 };
        },
        deleteMany: async (filter: Filter) => {
            const before = docs.length;
            for (let i = docs.length - 1; i >= 0; i--) if (matches(docs[i], filter)) docs.splice(i, 1);
            return { deletedCount: before - docs.length };
        },
    };
}

export const UserModel = fakeModel();
export const ContentModel = fakeModel();
export const ContentChunkModel = fakeModel();
export const LinkModel = fakeModel();

export function resetAll() {
    for (const model of [UserModel, ContentModel, ContentChunkModel, LinkModel]) model.reset();
}
