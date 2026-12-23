# JSONL object filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Kikuk00/makefun-u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/rank.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Kikuk00/makefun-u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/reward.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Reads the single `/input/<id>.in` file and writes `/output/<id>.out`
containing exactly the lines that parse as a single JSON value
(RFC 8259) whose top level is an object.

Approach: the input is read as a raw `Buffer` and split at LF bytes
only (CR stays part of the line, a final line without LF still counts,
a trailing LF adds no extra line). A cheap pre-check skips JSON
whitespace (space/tab/CR) and requires the first other byte to be
`{`, which drops arrays, strings, numbers, booleans, null, blanks and
lines led by non-JSON whitespace without parsing. Remaining lines go
through `JSON.parse` (whose grammar matches RFC 8259 exactly) and are
kept only if the result is a non-null, non-array object. Kept lines
are written byte-for-byte as they appeared, each followed by one LF;
nothing is trimmed, reformatted or re-encoded. The output file is
always written, even when empty. Node stdlib only.
