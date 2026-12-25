import { ObjectId } from "mongodb";
import { getDatabase } from "../config/database";
import Teachers from "../models/teachers";

export class TeachersRepository {
    private indexesInitialized = false;
    private get collection() {
        return getDatabase().collection<Teachers>("teachers");
    }
    async ensureIndexes(): Promise<void> {
        if (this.indexesInitialized) return;
        await this.collection.createIndex({nip: 1},{unique: true, name: "uniq_teachers_nip"});
        await this.collection.createIndex({nik: 1},{unique: true, name: "uniq_teachers_nik"});
        this.indexesInitialized = true
    }
    async findById(id: string) {
        return await this.collection.findOne(
            { _id: new ObjectId(id) }
        )
    }
    async findByNip(nip: string): Promise<Teachers | null> {
        return this.collection.findOne({ nip });
    }
    async findByNik(nik: string): Promise<Teachers | null> {
        return this.collection.findOne({ nik });
    }
    async create(teachers: Teachers) {
        return await this.collection.insertOne(teachers);
    }
    async findAll() {
        return await this.collection.find().toArray();
    }
    async update(id: string, data: Partial<Teachers>) {
        return await this.collection.updateOne(
            { _id: new ObjectId(id)},
            { $set: data }
        )
    }
    async delete(id: string) {
        return await this.collection.deleteOne(
            { _id: new ObjectId(id)}
        )
    } 
}

export const teachersRepository = new TeachersRepository();