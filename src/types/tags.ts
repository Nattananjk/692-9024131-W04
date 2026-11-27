import { RowDataPacket } from "mysql2";

export interface Tag extends RowDataPacket {
  id: number;
  tag_name: string;
  created_at: Date;
  updated_at: Date;
}