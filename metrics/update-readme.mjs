import {readFileSync,writeFileSync} from "node:fs";
import {replaceActivity} from "./minimal.mjs";
const [readme,activity]=process.argv.slice(2);
if(!readme||!activity)throw Error("Expected README and activity file");
writeFileSync(readme,replaceActivity(readFileSync(readme,"utf8"),readFileSync(activity,"utf8")));
