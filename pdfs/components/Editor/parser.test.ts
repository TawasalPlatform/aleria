import { describe, expect, it } from "@jest/globals";
import { getJsons, partialParse } from "./parser";

describe("partial parser", () => {
  it("should parse even without closed tag", () => {
    const input = '{ "name": "John", "age": 30, "city": "New York" ';
    const result = partialParse(input);

    expect(result.name).toBe("John");
    expect(result.age).toBe(30);
    expect(result.city).toBe("New York");
  });
  it("should parse even with wrong closed string", () => {
    const input = '{ "name": "John", "age": 30, "city": "New York';
    const result = partialParse(input);

    expect(result.name).toBe("John");
    expect(result.age).toBe(30);
    expect(result.city).toBe("New York");
  });
  it("should parse even with wrong closed string", () => {
    const input = '{ "name": "John", "age": 30, "city": "New York" ]';
    const result = partialParse(input);

    expect(result.name).toBe("John");
    expect(result.age).toBe(30);
    expect(result.city).toBe("New York");
  });
  it("should parse even with reversed closures", () => {
    const input = '[{ "name": "John", "age": 30, "city": "New York" ]}';
    const result = partialParse(input)[0];

    expect(result.name).toBe("John");
    expect(result.age).toBe(30);
    expect(result.city).toBe("New York");
  });
});

describe("full response parse", () => {
  const res = `
  {"name": "generate_image_from_prompt", "arguments": {"prompt": "A serene landscape with mountains in the background and a clear blue lake in the foreground"}}{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A serene landscape with mountains in the background and a clear blue lake in the foreground** - <@793853278395564045> (Waiting to start)"}
{"imageURL": "https://cdn.discordapp.com/attachments/1202876170350235689/1205545779557834782/0xtheigor_A_serene_landscape_with_mountains_in_the_background_a_c40c5f2c-67bc-442b-b184-76278acca163.png?ex=65d8c2ff&is=65c64dff&hm=981927e806d2409449d73781600d8a98edddd26f0e919c8c6dabbbc0cc1544a9&"}

{"content":{"direction":"col","children":[{"size":30,"node":{"content":{"children":[{"size":100,"node":{"content":{"type":"text","value":"This is a short text for your layout."}}}]}]]}}]}}

  `;
  it("should parse", () => {
    const jsons = getJsons(res);
    const last = jsons?.[jsons?.length - 1];
    expect(last).not.toBeNull();
    expect(last?.content.direction).toBe("col");
  });
});
