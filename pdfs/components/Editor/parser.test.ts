import { describe, expect, it } from "@jest/globals";
import { ARR, OBJ, parse, STR } from "partial-json";

function partialParse(input: string) {
  var parseResult = parse(input, STR | OBJ | ARR);
  console.log(parseResult);
  return parseResult;
}

describe("Parser", () => {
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
