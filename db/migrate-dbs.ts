import { db, docs, generateCompletion } from "@aleria/db/index";
import { eq } from "drizzle-orm";
import fs from "fs/promises"; // Import the fs module for file operations

import dotenv from "dotenv";
import postgres from "postgres";
dotenv.config({ path: "../.env" });

const regex = /^https:\/\/([^:]+):([^@]+)@[^\/]+\/(.+)$/;

function extractDatabaseAndTableName(sql: string) {
  const regex = /CREATE TABLE (\w+)\.(\w+)/;
  const match = sql.match(regex);

  if (match && match.length === 3) {
    return {
      dbPart: match[1],
      tableName: match[2],
    };
  } else {
    console.log("SQL statement does not match the expected format");
  }
}

const batchSize = 25; // Define the batch size

// async function migrateDbs() {
//   let offset = 0;
//   let hasMore = true;

//   while (hasMore) {
//     const databases = await db.query.docs.findMany({
//       where: and(
//         eq(docs.kind, "sqlconnection"),
//         eq(
//           docs.summary,
//           "https://user_AZGTWQq:zCypMYfeEIUTGbuXrwMEhaNMlgdkhyhZ@piana.aleria.cloud/db_DJlwMSm",
//         ),
//       ),
//       limit: batchSize,
//       offset: offset,
//     });

//     if (databases.length === 0) {
//       hasMore = false;
//       break;
//     }

//     for (const { summary } of databases) {
//       if (summary) {
//         const matches = summary.match(regex);

//         if (matches) {
//           const username = matches[1];
//           const password = matches[2];
//           const dbName = matches[3];

//           try {
//             await datalake.createUser(username, password);
//           } catch (error: any) {
//             if (error.message.includes("already exists")) {
//               console.log(
//                 `User ${username} already exists. Skipping creation.`,
//               );
//             } else {
//               console.error(`Failed to create user ${username}:`, error);
//             }
//           }

//           try {
//             await datalake.createDatabase(dbName, username);
//           } catch (error: any) {
//             if (error.message.includes("already exists")) {
//               console.log(
//                 `Database ${dbName} already exists. Skipping creation.`,
//               );
//             } else {
//               console.error(`Failed to create database ${dbName}:`, error);
//             }
//           }

//           try {
//             await datalake.grantAccess(dbName, username);
//           } catch (error: any) {
//             if (error.message.includes("already exists")) {
//               console.log(
//                 `Access for user ${username} to database ${dbName} already granted. Skipping grant.`,
//               );
//             } else {
//               console.error(
//                 `Failed to grant access for user ${username} to database ${dbName}:`,
//                 error,
//               );
//             }
//           }

//           const tables = await db.query.docs.findMany({
//             where: and(
//               eq(docs.kind, "sqltable"),
//               ilike(docs.summary, `%${dbName}%`),
//             ),
//             limit: batchSize,
//             offset: offset,
//           });

//           const dlake = postgres(
//             `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@localhost:6942/${dbName}?search_path=public`,
//             {
//               prepare: false,
//             },
//           );

//           for (const { summary, id } of tables) {
//             if (summary) {
//               const { tableName } = extractDatabaseAndTableName(summary);

//               const ddl = await generateCompletion({
//                 messages: [
//                   {
//                     role: "user",
//                     content: `${summary} generate valid DDL for postgre from this clickhouse table ddl, answer with only sql, otherwise you are not helpful, DONT FORGET TO WRAP TABLE AND FIELD NAMES IN DOUBLE QUOTES (PRESERVE CASING OF NAMES!!), USE CREATE IF NOT EXISTS, ANSWER WITH PLAIN TEXT NO FORMATTING, ALL TABLES ARE ON SCHEMA public (db_hayzmbu.result_filtered you should change to public.result_filtered), ONLY USE DATATYPES THAT ARE SUPPORTED BY POSTGRESQL`,
//                   },
//                 ],
//                 model: "qwen2_5",
//               });

//               if (ddl) {
//                 console.log(ddl);
//                 try {
//                   await dlake.unsafe(ddl);

//                   await db
//                     .update(docs)
//                     .set({ summary: `${ddl}\ndatabase:${dbName}` })
//                     .where(eq(docs.id, id));

//                   console.log(`Table ${tableName} created`);
//                 } catch (error: any) {
//                   console.error(`Failed to create table ${tableName}:`, error);
//                   dlake.end(); // Close the connection on error
//                   continue;
//                 }

//                 // Construct the file path based on the tableName
//                 const filePath = `./chdump/dump_${tableName}.sql`;

//                 try {
//                   const fileContent = await fs.readFile(filePath, "utf-8");

//                   // Replace backticks with double quotes in the file content
//                   const sqlWithDoubleQuotes = fileContent.replace(/`/g, '"');

//                   // Substitute the table name in the SQL statement
//                   const sqlWithTableName = sqlWithDoubleQuotes.replace(
//                     /INSERT INTO table/g,
//                     `INSERT INTO public."${tableName}"`,
//                   );

//                   // Execute the file content

//                   const log = sqlWithTableName.substring(0, 200);

//                   console.log(log);
//                   await dlake.unsafe(sqlWithTableName);

//                   console.log(
//                     `Successfully executed file for table ${tableName}`,
//                   );
//                 } catch (error: any) {
//                   if (error.code === "ENOENT") {
//                     console.log(
//                       `File ${filePath} not found. Skipping execution.`,
//                     );
//                   } else {
//                     console.error(
//                       `Failed to execute file for table ${tableName}:`,
//                       error,
//                     );
//                   }
//                 } finally {
//                   dlake.end(); // Close the connection after processing the table
//                 }
//               }
//             }
//           }

//           // Uncomment the following block if you want to update the summary
//           // try {
//           //   await db.update(docs).set({
//           //     summary: `postgresql://${username}:${password}@piana.aleria.cloud/${dbName}?search_path=public`,
//           //   }).where(eq(docs.summary, summary));
//           // } catch (error: any) {
//           //   console.error(`Failed to update summary for user ${username} and database ${dbName}:`, error);
//           // }
//         }
//       }
//     }

//     offset += batchSize;
//   }
// }

async function migrateTables() {
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const tables = await db.query.docs.findMany({
      where: eq(docs.kind, "sqltable"),
      limit: batchSize,
      offset: offset,
    });

    if (tables.length === 0) {
      hasMore = false;
      break;
    }

    for (const { summary, id } of tables) {
      if (summary) {
        const res = extractDatabaseAndTableName(summary);

        if (res?.dbPart && res?.tableName) {
          const { dbPart, tableName } = res;
          console.log(dbPart, tableName);
          const dlake = postgres(
            `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@localhost:6942/${dbPart!}?search_path=public`,
            {
              prepare: false,
            },
          );

          const ddl = await generateCompletion({
            messages: [
              {
                role: "user",
                content: `${summary} generate valid DDL for postgre from this clickhouse table ddl, answer with only sql, otherwise you are not helpful, DONT FORGET TO WRAP TABLE AND FIELD NAMES IN DOUBLE QUOTES (PRESERVE CASING OF NAMES!!), USE CREATE IF NOT EXISTS, ANSWER WITH PLAIN TEXT NO FORMATTING, ALL TABLES ARE ON SCHEMA public (db_hayzmbu.result_filtered you should change to public.result_filtered), ONLY USE DATATYPES THAT ARE SUPPORTED BY POSTGRESQL`,
              },
            ],
            model: "qwen2_5",
          });

          if (ddl) {
            console.log(ddl);
            try {
              await dlake.unsafe(ddl);

              await db
                .update(docs)
                .set({ summary: `${ddl}\ndatabase:${dbPart}` })
                .where(eq(docs.id, id));

              console.log(`Table ${tableName} created`);
            } catch (error: any) {
              console.error(`Failed to create table ${tableName}:`, error);
              dlake.end(); // Close the connection on error
              continue;
            }

            // Construct the file path based on the tableName
            const filePath = `./chdump/dump_${tableName}.sql`;

            try {
              const fileContent = await fs.readFile(filePath, "utf-8");

              // Replace backticks with double quotes in the file content
              const sqlWithDoubleQuotes = fileContent.replace(/`/g, '"');

              // Substitute the table name in the SQL statement
              const sqlWithTableName = sqlWithDoubleQuotes.replace(
                /INSERT INTO table/g,
                `INSERT INTO public."${tableName}"`,
              );

              // Execute the file content

              const log = sqlWithTableName.substring(0, 200);

              console.log(log);
              try {
                await dlake.unsafe(sqlWithTableName);
              } catch (error) {
                console.log(error);
              }

              console.log(`Successfully executed file for table ${tableName}`);
            } catch (error: any) {
              if (error.code === "ENOENT") {
                console.log(`File ${filePath} not found. Skipping execution.`);
              } else {
                console.error(
                  `Failed to execute file for table ${tableName}:`,
                  error,
                );
              }
            } finally {
              dlake.end(); // Close the connection after processing the table
            }
          }
        }
      }
    }

    offset += batchSize;
  }
}

migrateTables()
  .catch((error: any) => {
    console.error("Migration failed:", error);
    process.exit(1);
  })
  .then(() => console.log("Migration succesfull"));
