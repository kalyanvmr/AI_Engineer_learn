export function parse(file, chapter) {
  return file
    .trim()
    .replaceAll("\r", "")
    .split("\n\n")
    .map((row, i) => {
      const [line, ...lines] = row.split("\n");
      const [title, body, experiment, question, correct, b, c, reason] =
        line.split("|");
      const choices = [b, c];
      choices.splice((title.length + chapter + i) % 3, 0, correct);
      return {
        id: chapter + "-" + (i + 1),
        chapter,
        index: i + 1,
        title,
        body: body.split("~"),
        experiment,
        question,
        correct,
        choices,
        reason,
        code: lines.join("\n"),
      };
    });
}
