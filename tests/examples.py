"""Run each example independently, including its assertions."""
import contextlib
from pathlib import Path
import io

count = 0
for file in sorted(Path('src/course').glob('[0-9][0-9].txt')):
    for sample in file.read_text(encoding='utf8').strip().split('\n\n'):
        header, code = sample.split('\n', 1)
        assert len(header.split('|')) == 8
        title = header.split('|')[0]
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(compile(code, title, 'exec'), {})
        assert out.getvalue().strip(), title
        count += 1
assert count == 96
print(f'{count} starter programs passed.')
