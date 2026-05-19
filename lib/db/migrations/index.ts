import journal from "./meta/_journal.json";
import m0000 from "./0000_gifted_stingray.sql";

const sql = m0000 as unknown as string;

export default {
  journal,
  migrations: {
    "0000_gifted_stingray": sql,
  },
};
