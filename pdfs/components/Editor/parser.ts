export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.match(
    /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g,
  );

  const jsonMatches = splitted?.filter(
    (string) => string.startsWith("{") || string.startsWith("["),
  );
  console.log(splitted);

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          return JSON.parse(match);
        } catch (e) {
          console.log(match);
          console.log(e);
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractLastJson(content?: string) {
  if (!content) {
    return;
  }
  try {
    const singleJson = JSON.parse(content);
    if (singleJson) {
      return singleJson;
    }
  } catch (e) {}
  const jsons = getJsons(content);
  return jsons?.[jsons.length - 1];
}

console.log(
  "parsing json",
  getJsons(`
{"name": "generate_image_from_prompt", "arguments": {"prompt": "A realistic painting of an elephant in a savanna"}}{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
{"imageURL": "https://cdn.discordapp.com/attachments/1202876170350235689/1205241136147472454/0xtheigor_A_realistic_painting_of_an_elephant_in_a_savanna_ceef5208-b7a2-411d-9f21-31b78093acec.png?ex=65d7a747&is=65c53247&hm=1b395f449512c67eda35fdcf88e581353856164239d14ba73f81d4770a85200a&"}
{"name": "retrieve", "arguments": {"query": "short story about elephant"}}
Here's a JSON object that includes an image of an elephant and a short story about it:

\`\`\`json
{
  "content": {
    "direction": "row",
    "children": [
      {
        "size": 6,
        "node": {
          "type": "image",
          "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205241136147472454/0xtheigor_A_realistic_painting_of_an_elephant_in_a_savanna_ceef5208-b7a2-411d-9f21-31b78093acec.png?ex=65d7a747&is=65c53247&hm=1b395f449512c67eda35fdcf88e581353856164239d14ba73f81d4770a85200a&"
        }
      },
      {
        "size": 4,
        "node": {
          "type": "text",
          "value": "Once upon a time, in the vast savannas of Africa, there lived a majestic elephant named Jabali. Jabali was known for his wisdom and kindness, and he was loved by all the animals in the savanna. One day, a terrible drought struck the land, and the animals were struggling to find water. Jabali, being the wise leader he was, gathered all the animals and led them to a hidden watering hole. Thanks to Jabali's guidance, the animals were able to survive the harsh conditions and live happily ever after."
        }
      }
    ]
  }
}
\`\`\`
https://cdn.discordapp.com/attachments/1202877840295464960/1205242757497749524/A_short_animation_of_the_elephant_exploring_the_savannah_seed11387474286236533763.mp4?ex=65d7a8c9&is=65c533c9&hm=21f324f0618b80d9a5d93772a1eed44bb6787d6e5a6a47ff22c1a851b6d9cca1&"
  }
This JSON object includes an image of an elephant and a short story about an elephant named Jabali who leads the animals in the savanna to a hidden watering hole during a drought. The image is generated using the 'generate_image_from_prompt' function and the story is retrieved from the company database using the 'retrieve' function. The content is structured in a row with two children: one for the image and one for the story. The size of the image child is set to 6 and the size of the story child is set to 4, giving the image more space.
`),
);
