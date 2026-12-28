# Doubts about the source text

Points in the knowledge bases that the slide writers questioned. The source files are unchanged; the slides use the wording in the last column.

| File | What it says | Why it is in doubt | On the slides |
|---|---|---|---|
| `cs/02` `kolmogorov-complexity.md` | The count bounds strings compressed by "k or more" bits | Off by one: it bounds strings compressed by more than k bits | More than k bits |
| `cs/03` `timing-and-power.md` | "Builds on" does not list hardware description languages or FPGA and ASIC | Both of those files say they enable it | Divider shows it unconnected |
| `cs/07` `file-system-implementation.md` | A random 4 KiB disk read is "about a thousand times slower per byte" | Its own figures (5 to 10 ms, 100 to 250 MB/s) give about 120 to 610 times | "Hundreds of times" |
| `cs/08` `layering-and-the-end-to-end-principle.md` | QUIC was "invented in 2021" | 2021 is the standard; `udp-and-tcp.md` cites a 2017 deployment paper | No date |
