export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.split("\n");
  //   .match(
  //   /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g,
  // );

  const jsonMatches = splitted?.filter(
    (string) => string.startsWith("{") || string.startsWith("["),
  );
  // console.log("spliited:", splitted);

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          return JSON.parse(match);
        } catch (e) {
          console.log("failed match", match, e);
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

// console.log(
//   "parsing json",
//   getJsons(`
// {"name": "generate_image_from_prompt", "arguments": {"prompt": "A realistic painting of an elephant in a savanna"}}{"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A realistic painting of an elephant in a savanna** - <@793853278395564045> (Waiting to start)"}
// {"imageURL": "https://cdn.discordapp.com/attachments/1202876170350235689/1205241136147472454/0xtheigor_A_realistic_painting_of_an_elephant_in_a_savanna_ceef5208-b7a2-411d-9f21-31b78093acec.png?ex=65d7a747&is=65c53247&hm=1b395f449512c67eda35fdcf88e581353856164239d14ba73f81d4770a85200a&"}
// {"name": "retrieve", "arguments": {"query": "short story about elephant"}}
// Here's a JSON object that includes an image of an elephant and a short story about it:
//
// \`\`\`json
// {
//   "content": {
//     "direction": "row",
//     "children": [
//       {
//         "size": 6,
//         "node": {
//           "type": "image",
//           "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205241136147472454/0xtheigor_A_realistic_painting_of_an_elephant_in_a_savanna_ceef5208-b7a2-411d-9f21-31b78093acec.png?ex=65d7a747&is=65c53247&hm=1b395f449512c67eda35fdcf88e581353856164239d14ba73f81d4770a85200a&"
//         }
//       },
//       {
//         "size": 4,
//         "node": {
//           "type": "text",
//           "value": "Once upon a time, in the vast savannas of Africa, there lived a majestic elephant named Jabali. Jabali was known for his wisdom and kindness, and he was loved by all the animals in the savanna. One day, a terrible drought struck the land, and the animals were struggling to find water. Jabali, being the wise leader he was, gathered all the animals and led them to a hidden watering hole. Thanks to Jabali's guidance, the animals were able to survive the harsh conditions and live happily ever after."
//         }
//       }
//     ]
//   }
// }
// \`\`\`
// https://cdn.discordapp.com/attachments/1202877840295464960/1205242757497749524/A_short_animation_of_the_elephant_exploring_the_savannah_seed11387474286236533763.mp4?ex=65d7a8c9&is=65c533c9&hm=21f324f0618b80d9a5d93772a1eed44bb6787d6e5a6a47ff22c1a851b6d9cca1&"
//   }
// This JSON object includes an image of an elephant and a short story about an elephant named Jabali who leads the animals in the savanna to a hidden watering hole during a drought. The image is generated using the 'generate_image_from_prompt' function and the story is retrieved from the company database using the 'retrieve' function. The content is structured in a row with two children: one for the image and one for the story. The size of the image child is set to 6 and the size of the story child is set to 4, giving the image more space.
// `),
// );

// console.log(
//   "parsing another json",
//   getJsons(`{"name": "generate_image_from_prompt", "arguments": {"prompt": "A cute kitten playing with a ball of yarn"}}{"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "started", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (Waiting to start)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"status": "progress", "content": "**A cute kitten playing with a ball of yarn** - <@793853278395564045> (46%) (fast)"}
// {"imageURL": "https://cdn.discordapp.com/attachments/1202876170350235689/1205465182298447933/0xtheigor_A_cute_kitten_playing_with_a_ball_of_yarn_6cc8fc02-f408-4b58-bce5-c5f44c568074.png?ex=65d877ef&is=65c602ef&hm=a65281dafdf7afb846fee939dd052292c62b87add0fcd8fcca497e19186f080c&"}
// {"name": "generate_video_from_prompt", "arguments": {"prompt": "A very short story about a kitten who finds a lost toy and brings it back to its owner"}}{"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "started", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Creation job queued. (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"status": "progress", "content": "<@793853278395564045> Generating video... Be patient! (Prompt: A very short story about a kitten who finds a lost toy and brings it back to its owner  Author: <@793853278395564045>)"}
// {"videoURL": "https://cdn.discordapp.com/attachments/1202877840295464960/1205465843249455185/A_very_short_story_about_a_kitten_who_finds_a_lost_toy_and_brings_it_back_to_its_owner_seed17141651077875104146.mp4?ex=65d8788d&is=65c6038d&hm=671e064e496338d9b24d3762c7beba4b66a1a0ca7595d29de0fa2a2894f00024&"}
//
// { "content": { "direction": "row", "children": [{ "type": "image", "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205465182298447933/0xtheigor_A_cute_kitten_playing_with_a_ball_of_yarn_6cc8fc02-f408-4b58-bce5-c5f44c568074.png?ex=65d877ef&is=65c602ef&hm=a65281dafdf7afb846fee939dd052292c62b87add0fcd8fcca497e19186f080c&" }, { "type": "text", "value": "A very short story about a kitten who finds a lost toy and brings it back to its owner." }] } }
// { "content": { "direction": "row", "children": [{ "type": "text", value: "A very short story about a kitten and a ball of yarn" }, { "type": "image", "value": "https://cdn.discordapp.com/attachments/1202876170350235689/1205467127117647902/0xtheigor_A_cute_kitten_playing_with_a_ball_of_yarn_2e277d8e-7d57-4109-b9d5-568f2e3223db.png?ex=65d879bf&is=65c604bf&hm=2c1e95f02a1d46bfac1d998df0318f9644e397054ab08b90f781c31c3f1f04ee&" }] } }
// `),
// );
