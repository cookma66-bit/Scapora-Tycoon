# Scapora Tycoon 0.14.14 — Betta splendens

## Compatibility surface
- Stable species ID: `betta`; existing Atlas species identifier and save key unchanged. Standalone/offline: no API, network call, or mandatory dependency.
- Save extension: `animal.betta1414`: `v:1` with two validated alleles at each locus (`length, fan, crown, double, dumbo, base, blue, pattern, metal`); `animal.color` remains a valid legacy display color. Old fish migrate to Halfmoon male / Plakat female based on the previous textures, without deleting their ID, generation, ancestry, protection or original color.
- `tank.bettaNest1414`: optional `stage, days, count, homeSlot, male, female`; snapshots contain versioned genotype, existing IDs and generations. Return home slot follows rack moves. Invalid imported nests are removed; the existing male is never deleted by validation.
- Internal game events: purchase, planned pairing, nest/eggs, larvae, return, fry, cancellation. All use the existing log, cash, clock, and save services. No changes to Atlas or Studio contracts. No new public cross-product API.
- APIs inside this HTML module: pure `bettaFounder1414`, `bettaPhenotype1414`, `bettaCross1414`, `bettaBlueOdds1414`; use encoded, validated allele pairs. `bettaTick1414` called once per game day, independent of graphics and UI. Caches are disposable; underlying genotype is never altered by drawing.

## Design and approximations
- 8 selectable caudal morph combinations, 17 starter color/pattern presets including Koi/Marble, Galaxy, Butterfly, Cambodian, Bicolor, Dragon Scale; independent Dumbo flag. Founder variants are game presets, not claims about the genotype of any purchased real fish.
- Incomplete dominance of blue iridescent alleles T/S: heterozygous Royal Blue, homozygous Steel Blue or Turquoise, conditional on background. The other loci (including recessive short fins and Doubletail model, fan/crown/Dumbo, color hierarchy, pattern and metallic modifiers) use *simplified simulation rules*. Real fin and mosaic genetics involve multiple loci, environmental/developmental effects and epistasis; not an actual breeding prediction service.
- Research basis: Zhang et al., *The genetic architecture of phenotypic diversity in Betta fish*, Science Advances (2022); Kwon et al., *The genetic and evolutionary architecture of the domesticated Siamese fighting fish*, Science Advances (2022); IBC exhibition standards. See previous research for traits; game alleles do not claim to be real marker sequences.
- Nature graphics reuse the original photo-texture atlas, with modular tail masks, color blends, and bounded cache. Shape approximations are not individually photographed morphs. Detail mode uses procedural fin silhouettes. No external load or additional atlas download.
- Breeding is a player-triggered controlled pairing. Empty, mature 54 l breeding tank, stable water, suitable parameters, plants and resting leaf. Male home reserved. Female stays separate after simulated short pairing. Five game days (nest, egg, larval phase), then male returns before 5–9 simulated surviving fry enter grow-out. Abort/return state if conditions fail. Separation reminder at 50 days; stress risk at 60 days; ordinary adult single-fish compatibility rules remain. All quantities and timing are gameplay assumptions, not real husbandry guidance.
- Next refinement: dedicated photographic fin assets per sex and morph; more detailed polygenic trait models as documented evidence becomes available.

## Tests
`node tools/betta-test.cjs` (requires @napi-rs/canvas) runs 136 founder combinations, blue segregation, carrier state, nesting cycle, stable save serialization and real Canvas texture/cache checks. Existing GitHub browser smoke and Android CI continue to run on main.
