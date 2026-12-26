# RexBoard upstream skills (selected subset)

This folder vendors the MIT-licensed upstream RexBoard skill material for this project.

- Upstream: https://github.com/rexrainbow/phaser3-rex-notes/tree/master/skills/rexboard
- Pinned upstream commit: `a7f6fc8c5ca0e0f325ad896c2cfddd517dcb30a3`
- Evaluated package: `phaser4-rex-plugins@4.2.0`
- Project engine: `phaser@4.3.0`
- Copied skill families: setup/factory, grids/coordinates, board/chess, match/puzzle.

Use these skills only when implementing or evaluating RexBoard. Treat their examples as upstream guidance, not as proof that every API behavior matches the installed package: verify TypeScript declarations, runtime source, and the project's CI experiment. Known implementation/declaration mismatches are recorded in `docs/research/phaser/P6-rexboard-match3.md`.