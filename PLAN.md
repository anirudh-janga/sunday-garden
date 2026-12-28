# The plan, object by object

*Written by `tools/plan.ts`. Change the files it reads, not this page.*

Everything in the garden, 325 objects: how big the real thing is, the picture it is checked against, how it
moves and by what maths, and the code that draws it. The game reads the same files as this page:

| What | Where it is kept | What reads it |
|---|---|---|
| Pictures, with makers and licences | `references/` | The catalogue, beside each object |
| Petals and leaves cut from photographs | `assets/petals/` | `src/render/petalSheet.ts` |
| Stone, wood, bark, fur and feathers cut from photographs | `assets/surfaces/` | `src/render/surface.ts` |
| Figures and maths of movement | `assets/movement/movement.json` | `src/core/movement.ts`, then each creature and plant |
| Size, form and colour of each flower | `src/world/species/` | `src/world/flowers.ts` |

## Where it stands

- 325 objects have a size, a look and a movement written here.
- 324 are checked against a photograph; 1 still without one (free photo libraries were turning requests away).
- 5 flowers have petals cut from their photograph. The rest are shaped by hand from theirs, and most of those wear the veins of a photographed petal (hibiscus for broad petals, sunflower for slim ones).
- Most flowering plants wear leaf veins cut from one of three photographs (broad, smooth, or straight-veined), in their own outline and green.
- Stones, walls, timber, tree trunks, bunnies, ducks and songbirds wear the grain of a photograph (granite, boards, oak bark, fur, feathers) over their own shapes and colours. Butterflies, bees, dragonflies, hummingbirds and fish are still drawn by hand.
- **Next:** the petals of more flowers, and a picture for what has none.

Wings that beat faster than a screen can show are drawn slower, or they would seem to stand still:
above 8 beats a second, the drawn beat is 8 · (f / 8)^0.2. Creatures are drawn a few times life size so that
they can be seen, and flowers a little larger than life. Sizes that are not in the tables at the end are general
knowledge, not looked up.

## Flowers: Europe

- **Salvia** (`salvia`) *Salvia nemorosa*: 0.38–0.52 m tall
  - Look: Slender spires of small lipped flowers in whorls, purple-red bracts between them. Picture: [salvia](references/pictures/salvia.jpg).
  - Movement: Bends with the gusts and sways back at 2.1 Hz (stem rule, 0.52 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Pansy** (`pansy`) *Viola × wittrockiana*: 0.16–0.24 m tall
  - Look: A face: two upper petals, two at the sides, one broad lip below; dark lines and a yellow eye. Picture: [pansy](references/pictures/pansy.jpg). Petals cut from the photograph.
  - Movement: Bends with the gusts and sways back at 4.6 Hz (stem rule, 0.24 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Daisy** (`daisy`) *Bellis perennis*: 0.22–0.34 m tall
  - Look: Many white rays in two loose rows, laid flat; a domed yellow disc of tiny buds. Picture: [daisy](references/pictures/daisy.jpg). Petals cut from the photograph.
  - Movement: Bends with the gusts and sways back at 3.2 Hz (stem rule, 0.34 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Poppy** (`poppy`) *Papaver rhoeas*: 0.4–0.6 m tall
  - Look: Four crumpled, papery petals, broader than long, in a wide bowl; black at the heart round a green pod. Picture: [poppy](references/pictures/poppy.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Foxglove** (`foxglove`) *Digitalis purpurea*: 0.6–0.85 m tall
  - Look: Long tubular bells with a rolled lip, hanging down mostly on one side of the stem; pale, spotted throats; buds at the top. Picture: [foxglove](references/pictures/foxglove.jpg).
  - Movement: Bends with the gusts and sways back at 1.3 Hz (stem rule, 0.85 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Daffodil** (`daffodil`) *Narcissus pseudonarcissus*: 0.3–0.42 m tall
  - Look: Six pale petals spread flat behind a long, deeper yellow trumpet with a frilled rim; the flower faces sideways. Picture: [daffodil](references/pictures/daffodil.jpg).
  - Movement: Bends with the gusts and sways back at 2.6 Hz (stem rule, 0.42 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Bluebell** (`bluebell`) *Hyacinthoides non-scripta*: 0.22–0.32 m tall
  - Look: The stem bows over at the tip; narrow bells hang along one side, their six tips rolled right back. Picture: [bluebell](references/pictures/bluebell.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/small.ts](src/world/studies/small.ts)
- **Snowdrop** (`snowdrop`) *Galanthus nivalis*: 0.1–0.15 m tall
  - Look: One nodding flower to a stem: three long outer petals, a short inner cup marked green; narrow grey leaves. Picture: [snowdrop](references/pictures/snowdrop.jpg).
  - Movement: Bends with the gusts and sways back at 7.3 Hz (stem rule, 0.15 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Primrose** (`primrose`) *Primula vulgaris*: 0.1–0.15 m tall
  - Look: Pale five-petalled flowers, each petal notched, with a deeper yellow star at the middle. Picture: [primrose](references/pictures/primrose.jpg).
  - Movement: Bends with the gusts and sways back at 7.3 Hz (stem rule, 0.15 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Forget-me-not** (`forgetmenot`) *Myosotis sylvatica*: 0.16–0.24 m tall
  - Look: Loose sprays of flat five-petalled flowers, sky blue with a tiny yellow and white eye. Picture: [forgetmenot](references/pictures/forgetmenot.jpg).
  - Movement: Bends with the gusts and sways back at 4.6 Hz (stem rule, 0.24 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Lily of the valley** (`lilyofthevalley`) *Convallaria majalis*: 0.14–0.2 m tall
  - Look: One arching stalk of small round bells, all on one side, their rims curled out; two broad upright leaves. Picture: [lilyofthevalley](references/pictures/lilyofthevalley.jpg).
  - Movement: Bends with the gusts and sways back at 5.5 Hz (stem rule, 0.20 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Hellebore** (`hellebore`) *Helleborus*: 0.24–0.34 m tall
  - Look: Five broad, pointed petals in a nodding bowl, veined and flushed; a ring of cream stamens. Picture: [hellebore](references/pictures/hellebore.jpg).
  - Movement: Bends with the gusts and sways back at 3.2 Hz (stem rule, 0.34 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Delphinium** (`delphinium`) *Delphinium elatum*: 0.8–1.05 m tall
  - Look: A tall spire of open five-petalled flowers, each with a small pale or dark bee at the middle. Picture: [delphinium](references/pictures/delphinium.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.05 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Shasta daisy** (`shasta`) *Leucanthemum × superbum*: 0.45–0.62 m tall
  - Look: Long, broad white rays in one or two even rows, flat; a wide yellow disc. Picture: [shasta](references/pictures/shasta.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.62 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Cornflower** (`cornflower`) *Centaurea cyanus*: 0.4–0.6 m tall
  - Look: A ring of flared, deeply toothed trumpets round a tuft of violet; a scaly, egg-shaped base. Picture: [cornflower](references/pictures/cornflower.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Yarrow** (`yarrow`) *Achillea millefolium*: 0.45–0.62 m tall
  - Look: Flat plates made of many tiny white flowers, each with five blunt rays; feathery leaves. Picture: [yarrow](references/pictures/yarrow.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.62 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Sweet William** (`sweetwilliam`) *Dianthus barbatus*: 0.32–0.45 m tall
  - Look: A flat head of toothed, five-petalled flowers, each with a ring of white and dark red. Picture: [sweetwilliam](references/pictures/sweetwilliam.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Heather** (`heather`) *Calluna vulgaris*: 0.18–0.28 m tall
  - Look: Slim upright sprays crowded with tiny round pink bells. Picture: [heather](references/pictures/heather.jpg).
  - Movement: Bends with the gusts and sways back at 3.9 Hz (stem rule, 0.28 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Winter aconite** (`aconite`) *Eranthis hyemalis*: 0.08–0.12 m tall
  - Look: A shiny yellow cup sitting right on a ruff of narrow green leaves. Picture: [aconite](references/pictures/aconite.jpg).
  - Movement: Bends with the gusts and sways back at 9.1 Hz (stem rule, 0.12 m tall), drawn at 1.4 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **English rose** (`rose-cabbage`) *Rosa × centifolia*: 0.55–0.72 m tall
  - Look: A quartered cup, packed to the rim with short folded petals. Picture: [rose-cabbage](references/pictures/rose-cabbage.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.72 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Wild rose** (`rose-wild`) *Rosa canina*: 0.5–0.7 m tall
  - Look: Five broad heart-shaped petals laid flat, pale at the heart round a wide boss of gold stamens. Picture: [rose-wild](references/pictures/rose-wild.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Water lily** (`waterlily`) *Nymphaea alba*: 0.02–0.03 m tall
  - Look: Many rows of narrow white petals opening to a star round a brush of gold stamens. Picture: [waterlily](references/pictures/waterlily.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Water iris** (`waterflag`) *Iris pseudacorus*: 0.55–0.75 m tall
  - Look: Three broad drooping yellow falls and three small upright petals. Picture: [waterflag](references/pictures/waterflag.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Marsh marigold** (`marshmarigold`) *Caltha palustris*: 0.16–0.26 m tall
  - Look: Five round, shining yellow petals spread flat round many stamens; kidney-shaped leaves. Picture: [marshmarigold](references/pictures/marshmarigold.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Water forget-me-not** (`waterforgetmenot`) *Myosotis scorpioides*: 0.12–0.2 m tall
  - Look: Flat sky-blue flowers with five round petals and a yellow eye. Picture: [waterforgetmenot](references/pictures/waterforgetmenot.jpg).
  - Movement: Bends with the gusts and sways back at 5.5 Hz (stem rule, 0.20 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Solomon's seal** (`solomons-seal`) *Polygonatum multiflorum*: 0.55–0.8 m tall
  - Look: Narrow green-tipped bells hanging in twos and threes under a leafy arching stem. Picture: [solomons-seal](references/pictures/solomons-seal.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Baby's breath** (`babys-breath`) *Gypsophila paniculata*: 0.5–0.7 m tall
  - Look: A haze of tiny white flowers on hair-thin branching stems. Picture: [babys-breath](references/pictures/babys-breath.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Lady's mantle** (`ladys-mantle`) *Alchemilla mollis*: 0.3–0.42 m tall
  - Look: Froths of tiny yellow-green stars above round, pleated leaves. Picture: [ladys-mantle](references/pictures/ladys-mantle.jpg).
  - Movement: Bends with the gusts and sways back at 2.6 Hz (stem rule, 0.42 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Scabious** (`scabious`) *Scabiosa columbaria*: 0.5–0.7 m tall
  - Look: A ring of big ruffled outer flowers round a cushion of small pale ones. Picture: [scabious](references/pictures/scabious.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Globe thistle** (`globe-thistle`) *Echinops ritro*: 0.8–1.1 m tall
  - Look: A perfect steel-blue ball of stiff, narrow, pointed flowers. Picture: [globe-thistle](references/pictures/globe-thistle.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Fern** (`fern`) *Dryopteris filix-mas*: 0.35–0.45 m tall
  - Look: Fronds spread like a shuttlecock, each cut into many narrow leaflets that shorten to a point. Picture: [fern](references/pictures/fern.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Box ball** (`box-ball`) *Buxus sempervirens*: 0.3–0.38 m tall
  - Look: Small oval leaves in pairs, glossy, packed close; lighter new growth. Picture: [box-ball](references/pictures/box-ball.jpg).
  - Movement: Bends with the gusts and sways back at 2.9 Hz (stem rule, 0.38 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Edelweiss** (`edelweiss`) *Leontopodium nivale*: 0.1–0.18 m tall
  - Look: A flat star of woolly white bracts, uneven in length, round a bunch of small yellowish buttons. Picture: [edelweiss](references/pictures/edelweiss.jpg).
  - Movement: Bends with the gusts and sways back at 6.1 Hz (stem rule, 0.18 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Trumpet gentian** (`gentian`) *Gentiana acaulis*: 0.06–0.1 m tall
  - Look: A deep-blue trumpet, almost sitting on the ground, five points spread flat, green-spotted throat. Picture: [gentian](references/pictures/gentian.jpg).
  - Movement: Bends with the gusts and sways back at 11.0 Hz (stem rule, 0.10 m tall), drawn at 1.4 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Pasque flower** (`pasque-flower`) *Pulsatilla vulgaris*: 0.15–0.25 m tall
  - Look: Six pointed purple petals in a bell, a big gold boss; silky hairs all over. Picture: [pasque-flower](references/pictures/pasque-flower.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Harebell** (`harebell`) *Campanula rotundifolia*: 0.3–0.5 m tall
  - Look: Nodding round bells with five points turned out, on thread-thin stems. Picture: [harebell](references/pictures/harebell.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Cowslip** (`cowslip`) *Primula veris*: 0.15–0.25 m tall
  - Look: A one-sided bunch of nodding yellow flowers, each in a long pale, puffed sleeve. Picture: [cowslip](references/pictures/cowslip.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Snake’s head fritillary** (`snakes-head`) *Fritillaria meleagris*: 0.2–0.3 m tall
  - Look: One square-shouldered hanging bell, chequered purple and pink; thin grey leaves. Picture: [snakes-head](references/pictures/snakes-head.jpg).
  - Movement: Bends with the gusts and sways back at 3.7 Hz (stem rule, 0.30 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Thrift** (`thrift`) *Armeria maritima*: 0.12–0.2 m tall
  - Look: Round pink heads on bare stems above a cushion of needle leaves. Picture: [thrift](references/pictures/thrift.jpg).
  - Movement: Bends with the gusts and sways back at 5.5 Hz (stem rule, 0.20 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Sea holly** (`sea-holly`) *Eryngium alpinum*: 0.5–0.75 m tall
  - Look: A blue-green cone in a ruff of finely cut, spiny blue bracts. Picture: [sea-holly](references/pictures/sea-holly.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Autumn crocus** (`autumn-crocus`) *Colchicum autumnale*: 0.1–0.16 m tall
  - Look: Long pale tubes straight from the ground, six narrow lilac petals, no leaves. Picture: [autumn-crocus](references/pictures/autumn-crocus.jpg).
  - Movement: Bends with the gusts and sways back at 6.9 Hz (stem rule, 0.16 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Wood anemone** (`wood-anemone`) *Anemone nemorosa*: 0.08–0.14 m tall
  - Look: Six or seven white petals laid flat round gold stamens, over a ring of three cut leaves. Picture: [wood-anemone](references/pictures/wood-anemone.jpg).
  - Movement: Bends with the gusts and sways back at 7.8 Hz (stem rule, 0.14 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Cottage pink** (`pinks`) *Dianthus plumarius*: 0.2–0.32 m tall
  - Look: Five fringed petals laid flat, a darker eye; narrow blue-grey leaves. Picture: [pinks](references/pictures/pinks.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Masterwort** (`astrantia`) *Astrantia major*: 0.45–0.65 m tall
  - Look: A dome of tiny flowers on threads, in a star-shaped collar of pointed papery bracts. Picture: [astrantia](references/pictures/astrantia.jpg).
  - Movement: Bends with the gusts and sways back at 1.7 Hz (stem rule, 0.65 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Lilac** (`lilac`) *Syringa vulgaris*: 0.9–1.2 m tall
  - Look: Dense cone-shaped trusses of small four-petalled flowers; smooth heart-shaped leaves. Picture: [lilac](references/pictures/lilac.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Sweet violet** (`sweet-violet`) *Viola odorata*: 0.06–0.1 m tall
  - Look: Two petals up, two to the sides, one below, with a spur behind; heart-shaped leaves. Picture: [sweet-violet](references/pictures/sweet-violet.jpg).
  - Movement: Bends with the gusts and sways back at 11.0 Hz (stem rule, 0.10 m tall), drawn at 1.4 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)

## Flowers: Mediterranean & Western Asia

- **Tulip** (`tulip`) *Tulipa*: 0.34–0.46 m tall
  - Look: Six petals in a cup, pointed at the tip, dark at the base; one stem, broad leaves at its foot. Picture: [tulip](references/pictures/tulip.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.46 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Lavender** (`lavender`) *Lavandula angustifolia*: 0.38–0.55 m tall
  - Look: Short, blunt heads of tiny flowers on long bare stems above grey, narrow leaves. Picture: [lavender](references/pictures/lavender.jpg).
  - Movement: Bends with the gusts and sways back at 2.0 Hz (stem rule, 0.55 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Crocus** (`crocus`) *Crocus*: 0.1–0.15 m tall
  - Look: A goblet on the ground, opening to six rounded petals with bright orange stigmas; grassy leaves. Picture: [crocus](references/pictures/crocus.jpg).
  - Movement: Bends with the gusts and sways back at 7.3 Hz (stem rule, 0.15 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Hyacinth** (`hyacinth`) *Hyacinthus orientalis*: 0.22–0.3 m tall
  - Look: A thick spike packed with waxy six-pointed stars, petals curled back; strap leaves at the foot. Picture: [hyacinth](references/pictures/hyacinth.jpg).
  - Movement: Bends with the gusts and sways back at 3.7 Hz (stem rule, 0.30 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Iris** (`iris`) *Iris germanica*: 0.5–0.7 m tall
  - Look: Three petals stand up and meet in a dome; three hang down, each with a pale, furry beard. Picture: [iris](references/pictures/iris.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Grape hyacinth** (`muscari`) *Muscari armeniacum*: 0.12–0.18 m tall
  - Look: A tight cone of small round urns, each pinched at the mouth with a white rim; paler at the top. Picture: [muscari](references/pictures/muscari.jpg).
  - Movement: Bends with the gusts and sways back at 6.1 Hz (stem rule, 0.18 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Ranunculus** (`ranunculus`) *Ranunculus asiaticus*: 0.28–0.38 m tall
  - Look: The wild plant: glossy rounded petals in a shallow bowl round a dark button (garden ones are doubled into a ball). Picture: [ranunculus](references/pictures/ranunculus.jpg).
  - Movement: Bends with the gusts and sways back at 2.9 Hz (stem rule, 0.38 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Sweet pea** (`sweetpea`) *Lathyrus odoratus*: 0.4–0.6 m tall
  - Look: A broad upright banner behind two folded wings; two or three flowers to a stalk. Picture: [sweetpea](references/pictures/sweetpea.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Snapdragon** (`snapdragon`) *Antirrhinum majus*: 0.42–0.6 m tall
  - Look: Puffed two-lipped flowers closed like a mouth, two lobes up and three down, a yellow bump on the lower lip. Picture: [snapdragon](references/pictures/snapdragon.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Hollyhock** (`hollyhock`) *Alcea rosea*: 0.95–1.2 m tall
  - Look: Great flat, ruffled saucers held against a tall stem, darker at the heart round a pale column; round buds above. Picture: [hollyhock](references/pictures/hollyhock.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Allium** (`allium`) *Allium hollandicum*: 0.65–0.9 m tall
  - Look: A perfect ball of many thin six-pointed stars on a bare stem. Picture: [allium](references/pictures/allium.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Calendula** (`calendula`) *Calendula officinalis*: 0.3–0.42 m tall
  - Look: Two or three rows of flat, narrow, square-ended rays round a dark disc. Picture: [calendula](references/pictures/calendula.jpg).
  - Movement: Bends with the gusts and sways back at 2.6 Hz (stem rule, 0.42 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Cyclamen** (`cyclamen`) *Cyclamen hederifolium*: 0.12–0.18 m tall
  - Look: Five petals swept straight back up from a nodding mouth, dark at the base; marbled heart leaves. Picture: [cyclamen](references/pictures/cyclamen.jpg).
  - Movement: Bends with the gusts and sways back at 6.1 Hz (stem rule, 0.18 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Lamb's ear** (`lambs-ear`) *Stachys byzantina*: 0.1–0.15 m tall
  - Look: Thick, tongue-shaped, white-felted leaves in loose rosettes. Picture: [lambs-ear](references/pictures/lambs-ear.jpg).
  - Movement: Bends with the gusts and sways back at 7.3 Hz (stem rule, 0.15 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Crown imperial** (`crown-imperial`) *Fritillaria imperialis*: 0.8–1.05 m tall
  - Look: A ring of big hanging orange bells under a tuft of green leaves on a stout dark stem. Picture: [crown-imperial](references/pictures/crown-imperial.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.05 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Oleander** (`oleander`) *Nerium oleander*: 0.9–1.2 m tall
  - Look: Bunches of pink five-petalled flowers at the branch ends; long narrow leaves in threes. Picture: [oleander](references/pictures/oleander.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Love-in-a-mist** (`nigella`) *Nigella damascena*: 0.35–0.5 m tall
  - Look: Blue petals in two rows inside a mist of thread-fine green; a tall green middle. Picture: [nigella](references/pictures/nigella.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Rock rose** (`rock-rose`) *Cistus*: 0.5–0.75 m tall
  - Look: Five crumpled tissue-paper petals round a gold middle; grey, wavy leaves. Picture: [rock-rose](references/pictures/rock-rose.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Foxtail lily** (`foxtail-lily`) *Eremurus*: 1.1–1.4 m tall
  - Look: A tall tapering spire of starry flowers opening from the bottom, stamens standing out. Picture: [foxtail-lily](references/pictures/foxtail-lily.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.40 m tall), drawn at 0.6 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Damask rose** (`damask-rose`) *Rosa × damascena*: 0.6–0.85 m tall
  - Look: Loose, ruffled pink flowers of many petals in small bunches. Picture: [damask-rose](references/pictures/damask-rose.jpg).
  - Movement: Bends with the gusts and sways back at 1.3 Hz (stem rule, 0.85 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Oriental poppy** (`oriental-poppy`) *Papaver orientale*: 0.6–0.85 m tall
  - Look: Huge crumpled scarlet bowl, a black blotch on each petal, a mass of black-purple stamens. Picture: [oriental-poppy](references/pictures/oriental-poppy.jpg).
  - Movement: Bends with the gusts and sways back at 1.3 Hz (stem rule, 0.85 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Poppy anemone** (`windflower`) *Anemone coronaria*: 0.25–0.38 m tall
  - Look: Broad round petals in a shallow bowl, a dark blue-black button and ring of stamens. Picture: [windflower](references/pictures/windflower.jpg).
  - Movement: Bends with the gusts and sways back at 2.9 Hz (stem rule, 0.38 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Madonna lily** (`madonna-lily`) *Lilium candidum*: 0.8–1.1 m tall
  - Look: Pure white wide trumpets with yellow anthers, several up the stem, with upright buds. Picture: [madonna-lily](references/pictures/madonna-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Bear’s breeches** (`acanthus`) *Acanthus mollis*: 0.9–1.2 m tall
  - Look: White lipped flowers under purple hoods, in rows up a tall spire; big cut leaves. Picture: [acanthus](references/pictures/acanthus.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Persian lily** (`persian-lily`) *Fritillaria persica*: 0.7–0.95 m tall
  - Look: A tall spire of dusky plum bells; grey-green twisted leaves. Picture: [persian-lily](references/pictures/persian-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.95 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Siberian squill** (`squill`) *Scilla siberica*: 0.08–0.14 m tall
  - Look: Nodding, bright-blue six-pointed stars, a dark line down each petal; two to four strap leaves. Picture: [squill](references/pictures/squill.jpg).
  - Movement: Bends with the gusts and sways back at 7.8 Hz (stem rule, 0.14 m tall), drawn at 1.3 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Candytuft** (`candytuft`) *Iberis sempervirens*: 0.15–0.25 m tall
  - Look: A flat ring of small white four-petalled flowers, the two outer petals much larger. Picture: [candytuft](references/pictures/candytuft.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Stock** (`stock`) *Matthiola incana*: 0.35–0.5 m tall
  - Look: Loose spires of four-petalled flowers; soft grey leaves. Picture: [stock](references/pictures/stock.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Statice** (`statice`) *Limonium sinuatum*: 0.4–0.6 m tall
  - Look: Stiff, papery purple cups along the top of winged stems, each holding a tiny white flower. Picture: [statice](references/pictures/statice.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)

## Flowers: East Asia

- **Chrysanthemum** (`chrysanthemum`) *Chrysanthemum × morifolium*: 0.28–0.4 m tall
  - Look: Dozens of narrow petals curving in to a full, rounded head; no disc to be seen. Picture: [chrysanthemum](references/pictures/chrysanthemum.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Anemone** (`anemone`) *Anemone hupehensis*: 0.45–0.65 m tall
  - Look: Five broad overlapping petals opened nearly flat, a green button inside a ring of gold stamens. Picture: [anemone](references/pictures/anemone.jpg).
  - Movement: Bends with the gusts and sways back at 1.7 Hz (stem rule, 0.65 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Sedum** (`sedum`) *Hylotelephium spectabile*: 0.24–0.34 m tall
  - Look: A flat dome of hundreds of tiny five-pointed stars; thick, fleshy grey-green leaves. Picture: [sedum](references/pictures/sedum.jpg).
  - Movement: Bends with the gusts and sways back at 3.2 Hz (stem rule, 0.34 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Peony** (`peony`) *Paeonia lactiflora*: 0.45–0.6 m tall
  - Look: A heavy ball of ruffled petals inside a saucer of broad outer ones. Picture: [peony](references/pictures/peony.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Hydrangea** (`hydrangea`) *Hydrangea macrophylla*: 0.5–0.7 m tall
  - Look: A rounded head of flat four-petalled flowers, edge to edge; large toothed leaves. Picture: [hydrangea](references/pictures/hydrangea.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Lily** (`lily`) *Lilium (Asiatic and Oriental)*: 0.7–0.95 m tall
  - Look: Six long petals rolled back at the tips, a yellow stripe down each; six long stamens with rust-brown anthers. Picture: [lily](references/pictures/lily.jpg). Petals cut from the photograph.
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.95 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Daylily** (`daylily`) *Hemerocallis*: 0.55–0.75 m tall
  - Look: A wide trumpet of six petals, the inner three broader and wavy, a yellow throat; curved stamens. Picture: [daylily](references/pictures/daylily.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Hybrid tea rose** (`rose-tea`) *Rosa chinensis (hybrid tea)*: 0.6–0.8 m tall
  - Look: A high pointed heart in a spiral, outer petals broad with their edges rolled back. Picture: [rose-tea](references/pictures/rose-tea.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Floribunda rose** (`rose-floribunda`) *Rosa multiflora (floribunda)*: 0.45–0.6 m tall
  - Look: A full, cupped rose with its outer petals rolled back, on a leafy stem. Picture: [rose-floribunda](references/pictures/rose-floribunda.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Climbing rose** (`rose-climber`) *Rosa multiflora (climber)*: 0.9–1.2 m tall
  - Look: A quartered, many-petalled pink rose; the bloom hangs a little on its stem. Picture: [rose-climber](references/pictures/rose-climber.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Patio rose** (`rose-mini`) *Rosa chinensis minima*: 0.24–0.34 m tall
  - Look: A small, open rose of pointed petals round gold stamens. Picture: [rose-mini](references/pictures/rose-mini.jpg).
  - Movement: Bends with the gusts and sways back at 3.2 Hz (stem rule, 0.34 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Bleeding heart** (`bleeding-heart`) *Lamprocapnos spectabilis*: 0.45–0.65 m tall
  - Look: Hearts in a row along an arching stem, each with a white drop between two turned-up tips. Picture: [bleeding-heart](references/pictures/bleeding-heart.jpg).
  - Movement: Bends with the gusts and sways back at 1.7 Hz (stem rule, 0.65 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Ornamental grass** (`grass`) *Miscanthus sinensis*: 0.5–0.7 m tall
  - Look: A clump of long arching blades with fine, silky plumes standing over it. Picture: [grass](references/pictures/grass.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Hosta** (`hosta`) *Hosta*: 0.25–0.32 m tall
  - Look: Overlapping broad pointed leaves with deep ribs from stalk to tip. Picture: [hosta](references/pictures/hosta.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Camellia** (`camellia`) *Camellia japonica*: 0.8–1.1 m tall
  - Look: Petals overlapping in neat circles, smaller toward the middle, all rounded. Picture: [camellia](references/pictures/camellia.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Azalea** (`azalea`) *Rhododendron indicum*: 0.5–0.75 m tall
  - Look: Wide five-lobed trumpets in bunches, freckled on the upper lobe, long curved stamens. Picture: [azalea](references/pictures/azalea.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Japanese iris** (`japanese-iris`) *Iris ensata*: 0.6–0.85 m tall
  - Look: Three broad drooping falls, each with a yellow flash; short upright petals. Picture: [japanese-iris](references/pictures/japanese-iris.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Red spider lily** (`spider-lily`) *Lycoris radiata*: 0.4–0.55 m tall
  - Look: Narrow red petals curled right back, and very long stamens sweeping out and up. Picture: [spider-lily](references/pictures/spider-lily.jpg).
  - Movement: Bends with the gusts and sways back at 2.0 Hz (stem rule, 0.55 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Balloon flower** (`balloon-flower`) *Platycodon grandiflorus*: 0.4–0.6 m tall
  - Look: A wide five-pointed star joined at the base like a shallow bowl; veined; round balloon buds. Picture: [balloon-flower](references/pictures/balloon-flower.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Astilbe** (`astilbe`) *Astilbe*: 0.5–0.75 m tall
  - Look: Upright feathery plumes over ferny leaves. Picture: [astilbe](references/pictures/astilbe.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Toad lily** (`toad-lily`) *Tricyrtis hirta*: 0.4–0.6 m tall
  - Look: Six spreading pale petals thickly spotted purple, a raised spotted fountain at the middle. Picture: [toad-lily](references/pictures/toad-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Cymbidium** (`cymbidium`) *Cymbidium goeringii*: 0.4–0.6 m tall
  - Look: Three narrow green sepals spread wide, two petals hooded over a pale, spotted lip. Picture: [cymbidium](references/pictures/cymbidium.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Chinese lantern** (`chinese-lantern`) *Physalis alkekengi*: 0.4–0.6 m tall
  - Look: Papery orange lanterns, ribbed and pointed at the bottom, hanging from a leafy stem. Picture: [chinese-lantern](references/pictures/chinese-lantern.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Flowering quince** (`quince`) *Chaenomeles*: 0.7–1 m tall
  - Look: Cupped five-petalled coral flowers in bunches close against bare wood, gold stamens. Picture: [quince](references/pictures/quince.jpg).
  - Movement: Bends with the gusts and sways back at 1.1 Hz (stem rule, 1.00 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Tiger lily** (`tiger-lily`) *Lilium lancifolium*: 0.9–1.2 m tall
  - Look: Hanging orange flowers, petals rolled right back, dark spots; long stamens. Picture: [tiger-lily](references/pictures/tiger-lily.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Candelabra primrose** (`candelabra-primrose`) *Primula japonica*: 0.35–0.5 m tall
  - Look: Flowers in rings one above another up the stem; a big rosette of toothed leaves. Picture: [candelabra-primrose](references/pictures/candelabra-primrose.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Fuji cherry** (`fuji-cherry`) *Prunus incisa*: 0.8–1.1 m tall
  - Look: Small flat flowers with five notched petals, blush, dark red at the heart. Picture: [fuji-cherry](references/pictures/fuji-cherry.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Spider chrysanthemum** (`spider-mum`) *Chrysanthemum × morifolium*: 0.5–0.7 m tall
  - Look: Long thread-like petals, rolled into quills, curving out and hooking up at the tips. Picture: [spider-mum](references/pictures/spider-mum.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Gardenia** (`gardenia`) *Gardenia jasminoides*: 0.6–0.9 m tall
  - Look: Creamy double flowers, waxy petals laid in turning rows; glossy leaves. Picture: [gardenia](references/pictures/gardenia.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Hakone grass** (`hakone-grass`) *Hakonechloa macra*: 0.3–0.4 m tall
  - Look: A mound of ribbon leaves all falling the same way, gold striped with green. Picture: [hakone-grass](references/pictures/hakone-grass.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Japanese painted fern** (`painted-fern`) *Athyrium niponicum*: 0.3–0.4 m tall
  - Look: Silver-grey fronds with a dark red midrib, spread low. Picture: [painted-fern](references/pictures/painted-fern.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)

## Flowers: South & Southeast Asia

- **Lotus** (`lotus`) *Nelumbo nucifera*: 0.5–0.7 m tall
  - Look: Wide, scoop-shaped pointed petals opening flat, pink at the tips; a flat-topped yellow seed-pod. Picture: [lotus](references/pictures/lotus.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Himalayan blue poppy** (`blue-poppy`) *Meconopsis betonicifolia*: 0.6–0.9 m tall
  - Look: Broad silky blue petals round a ring of gold stamens; the flower looks sideways. Picture: [blue-poppy](references/pictures/blue-poppy.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Rhododendron** (`rhododendron`) *Rhododendron arboreum*: 0.9–1.2 m tall
  - Look: A round truss of red bells, a dozen or more; long leaves hanging below. Picture: [rhododendron](references/pictures/rhododendron.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Moth orchid** (`moth-orchid`) *Phalaenopsis amabilis*: 0.4–0.55 m tall
  - Look: Two great round petals like wings, three smaller sepals behind; a small lip; an arching spray. Picture: [moth-orchid](references/pictures/moth-orchid.jpg).
  - Movement: Bends with the gusts and sways back at 2.0 Hz (stem rule, 0.55 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Blue vanda** (`vanda`) *Vanda coerulea*: 0.5–0.7 m tall
  - Look: Flat round flowers, five nearly equal broad parts, chequered with darker veins; two ranks of strap leaves. Picture: [vanda](references/pictures/vanda.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Hibiscus** (`hibiscus`) *Hibiscus rosa-sinensis*: 0.9–1.2 m tall
  - Look: Five broad overlapping petals, a dark throat, one long column with gold dots at its tip. Picture: [hibiscus](references/pictures/hibiscus.jpg). Petals cut from the photograph.
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Arabian jasmine** (`jasmine`) *Jasminum sambac*: 0.5–0.8 m tall
  - Look: Small white stars of rounded petals, sometimes doubled; paired oval leaves. Picture: [jasmine](references/pictures/jasmine.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Torch ginger** (`torch-ginger`) *Etlingera elatior*: 1–1.3 m tall
  - Look: A cone of small waxy red bracts above a skirt of big ones, on a bare stem. Picture: [torch-ginger](references/pictures/torch-ginger.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.30 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Ixora** (`ixora`) *Ixora coccinea*: 0.5–0.8 m tall
  - Look: Rounded heads of four-petalled crosses on long thin tubes; leathery leaves in pairs. Picture: [ixora](references/pictures/ixora.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Cockscomb** (`cockscomb`) *Celosia argentea*: 0.3–0.5 m tall
  - Look: Stiff, shining pointed bracts packed in a flame-shaped spike. Picture: [cockscomb](references/pictures/cockscomb.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **White ginger lily** (`ginger-lily`) *Hedychium coronarium*: 0.9–1.2 m tall
  - Look: White butterflies: two spread wings and a broad notched lip; long leaves up the stem. Picture: [ginger-lily](references/pictures/ginger-lily.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Drumstick primula** (`drumstick-primula`) *Primula denticulata*: 0.2–0.3 m tall
  - Look: A ball of lilac five-petalled flowers, notched, each with a yellow eye. Picture: [drumstick-primula](references/pictures/drumstick-primula.jpg).
  - Movement: Bends with the gusts and sways back at 3.7 Hz (stem rule, 0.30 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Cobra lily** (`cobra-lily`) *Arisaema*: 0.4–0.6 m tall
  - Look: A striped, dark hood folded over at the top like a cobra; three-part leaves. Picture: [cobra-lily](references/pictures/cobra-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Siam tulip** (`siam-tulip`) *Curcuma alismatifolia*: 0.5–0.7 m tall
  - Look: Pointed pink bracts at the top opening like a tulip, small green pockets below. Picture: [siam-tulip](references/pictures/siam-tulip.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Garden balsam** (`balsam`) *Impatiens balsamina*: 0.4–0.6 m tall
  - Look: Soft, layered flowers close against a stout stem among long, toothed leaves. Picture: [balsam](references/pictures/balsam.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Pagoda flower** (`pagoda-flower`) *Clerodendrum paniculatum*: 0.9–1.2 m tall
  - Look: A tiered pyramid of small scarlet flowers with long stamens over big leaves. Picture: [pagoda-flower](references/pictures/pagoda-flower.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)

## Flowers: Africa

- **Geranium** (`geranium`) *Pelargonium*: 0.25–0.36 m tall
  - Look: A rounded head of flat flowers, five broad petals each, the upper two veined darker; round, scalloped leaves. Picture: [geranium](references/pictures/geranium.jpg).
  - Movement: Bends with the gusts and sways back at 3.0 Hz (stem rule, 0.36 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Gladiolus** (`gladiolus`) *Gladiolus*: 0.8–1.05 m tall
  - Look: Open flowers up one side of the stem, each with an upper hood and streaked lower petals. Picture: [gladiolus](references/pictures/gladiolus.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.05 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Red hot poker** (`red-hot-poker`) *Kniphofia*: 0.8–1.1 m tall
  - Look: A thick torch of drooping tubes, scarlet above and yellow below. Picture: [red-hot-poker](references/pictures/red-hot-poker.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **King protea** (`king-protea`) *Protea cynaroides*: 0.7–1 m tall
  - Look: A wide bowl of stiff, pointed pink bracts round a white-topped, woolly dome. Picture: [king-protea](references/pictures/king-protea.jpg).
  - Movement: Bends with the gusts and sways back at 1.1 Hz (stem rule, 1.00 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Pincushion protea** (`pincushion-protea`) *Leucospermum cordifolium*: 0.6–0.9 m tall
  - Look: A dome of long wiry orange styles, curving up and in, each with a small knob. Picture: [pincushion-protea](references/pictures/pincushion-protea.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Bird of paradise** (`bird-of-paradise`) *Strelitzia reginae*: 0.9–1.2 m tall
  - Look: A long beak held level; from it stand pointed orange sepals and a blue arrow. Picture: [bird-of-paradise](references/pictures/bird-of-paradise.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Calla lily** (`calla`) *Zantedeschia aethiopica*: 0.5–0.75 m tall
  - Look: One white sheet rolled into a funnel, its edge curled out, drawn to a point; a yellow finger inside. Picture: [calla](references/pictures/calla.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Agapanthus** (`agapanthus`) *Agapanthus praecox*: 0.7–1 m tall
  - Look: A loose ball of blue trumpets on long stalks; many strap leaves. Picture: [agapanthus](references/pictures/agapanthus.jpg).
  - Movement: Bends with the gusts and sways back at 1.1 Hz (stem rule, 1.00 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Clivia** (`clivia`) *Clivia miniata*: 0.4–0.55 m tall
  - Look: A sheaf of long orange trumpets with yellow throats above dark strap leaves. Picture: [clivia](references/pictures/clivia.jpg).
  - Movement: Bends with the gusts and sways back at 2.0 Hz (stem rule, 0.55 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Krantz aloe** (`aloe`) *Aloe arborescens*: 0.6–0.9 m tall
  - Look: Tapering spikes of drooping red tubes; a rosette of narrow, toothed grey-green leaves. Picture: [aloe](references/pictures/aloe.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Cape leadwort** (`plumbago`) *Plumbago auriculata*: 0.6–0.85 m tall
  - Look: Heads of flat, pale-blue five-petalled flowers with a darker line down each petal. Picture: [plumbago](references/pictures/plumbago.jpg).
  - Movement: Bends with the gusts and sways back at 1.3 Hz (stem rule, 0.85 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Gerbera** (`gerbera`) *Gerbera jamesonii*: 0.3–0.45 m tall
  - Look: Many long narrow rays in two rows, laid flat; an inner ring of short ones round a green-gold eye. Picture: [gerbera](references/pictures/gerbera.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Gazania** (`gazania`) *Gazania rigens*: 0.15–0.25 m tall
  - Look: One row of pointed rays laid flat, a dark ring at their base; silvery-backed leaves. Picture: [gazania](references/pictures/gazania.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Cape daisy** (`african-daisy`) *Osteospermum*: 0.3–0.42 m tall
  - Look: A dozen or so blunt white rays laid flat round a small dark blue eye. Picture: [african-daisy](references/pictures/african-daisy.jpg).
  - Movement: Bends with the gusts and sways back at 2.6 Hz (stem rule, 0.42 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Freesia** (`freesia`) *Freesia*: 0.3–0.4 m tall
  - Look: Upright funnels in a row on a stem that bends level; buds smaller toward the tip. Picture: [freesia](references/pictures/freesia.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Crocosmia** (`crocosmia`) *Crocosmia × crocosmiiflora*: 0.6–0.9 m tall
  - Look: Arching zigzag stems with two rows of orange-red stars and buds; pleated sword leaves. Picture: [crocosmia](references/pictures/crocosmia.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Nerine** (`nerine`) *Nerine bowdenii*: 0.45–0.6 m tall
  - Look: Six narrow petals with crinkled edges, curled right back; long stamens. Picture: [nerine](references/pictures/nerine.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Flame lily** (`flame-lily`) *Gloriosa superba*: 0.8–1.1 m tall
  - Look: Six wavy petals swept straight up like flames, red with yellow edges; stamens spread out below. Picture: [flame-lily](references/pictures/flame-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **African violet** (`african-violet`) *Saintpaulia ionantha*: 0.08–0.12 m tall
  - Look: Flat violet flowers, two small petals above three larger, two gold anthers; a rosette of furry leaves. Picture: [african-violet](references/pictures/african-violet.jpg).
  - Movement: Bends with the gusts and sways back at 9.1 Hz (stem rule, 0.12 m tall), drawn at 1.4 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Busy Lizzie** (`impatiens`) *Impatiens walleriana*: 0.2–0.3 m tall
  - Look: Flat flowers with broad petals nearly covering a low mound of pointed leaves. Picture: [impatiens](references/pictures/impatiens.jpg).
  - Movement: Bends with the gusts and sways back at 3.7 Hz (stem rule, 0.30 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Madagascar periwinkle** (`periwinkle`) *Catharanthus roseus*: 0.25–0.35 m tall
  - Look: Five flat petals, each a little lopsided, round a small dark eye; glossy leaves in pairs. Picture: [periwinkle](references/pictures/periwinkle.jpg).
  - Movement: Bends with the gusts and sways back at 3.1 Hz (stem rule, 0.35 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Blue lily of the Nile** (`blue-lily`) *Nymphaea caerulea*: 0.12–0.18 m tall
  - Look: A star of narrow, pointed pale-blue petals round a brush of gold and violet. Picture: [blue-lily](references/pictures/blue-lily.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)

## Flowers: North America

- **Aster** (`aster`) *Symphyotrichum novae-angliae*: 0.34–0.5 m tall
  - Look: Many narrow rays laid flat round a small orange-gold disc; several flowers to a branching stem. Picture: [aster](references/pictures/aster.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Black-eyed Susan** (`rudbeckia`) *Rudbeckia hirta*: 0.4–0.58 m tall
  - Look: Narrow gold rays spreading flat, drooping a little; a rounded dark purple-brown button. Picture: [rudbeckia](references/pictures/rudbeckia.jpg).
  - Movement: Bends with the gusts and sways back at 1.9 Hz (stem rule, 0.58 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Sunflower** (`sunflower`) *Helianthus annuus*: 0.8–1.05 m tall
  - Look: Two rows of pointed rays round a very wide flat disc; big rough heart-shaped leaves up the stem. Picture: [sunflower](references/pictures/sunflower.jpg). Petals cut from the photograph.
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.05 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Lupin** (`lupin`) *Lupinus polyphyllus*: 0.6–0.8 m tall
  - Look: A tall spire of pea flowers in rings, pointed at the tip; leaves like open hands. Picture: [lupin](references/pictures/lupin.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Coneflower** (`echinacea`) *Echinacea purpurea*: 0.55–0.75 m tall
  - Look: Long pink rays hanging down from a big rounded, bristly orange-brown cone. Picture: [echinacea](references/pictures/echinacea.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Phlox** (`phlox`) *Phlox paniculata*: 0.5–0.7 m tall
  - Look: A domed head of flat, round five-petalled flowers that just touch. Picture: [phlox](references/pictures/phlox.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Blanket flower** (`gaillardia`) *Gaillardia*: 0.35–0.5 m tall
  - Look: Red rays tipped yellow, each cut into three teeth; a domed dark-red and gold centre. Picture: [gaillardia](references/pictures/gaillardia.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Sneezeweed** (`helenium`) *Helenium autumnale*: 0.55–0.75 m tall
  - Look: Wedge-shaped rays with three teeth, held a little below a round, knobbly gold ball. Picture: [helenium](references/pictures/helenium.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Goldenrod** (`goldenrod`) *Solidago*: 0.6–0.85 m tall
  - Look: Arching plumes of tiny gold flowers along the upper sides of short branches. Picture: [goldenrod](references/pictures/goldenrod.jpg).
  - Movement: Bends with the gusts and sways back at 1.3 Hz (stem rule, 0.85 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Pickerelweed** (`pickerelweed`) *Pontederia cordata*: 0.4–0.55 m tall
  - Look: A dense spike of small two-lipped violet flowers. Picture: [pickerelweed](references/pictures/pickerelweed.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Arrowhead** (`arrowhead`) *Sagittaria latifolia*: 0.35–0.5 m tall
  - Look: Three round white petals round a yellow middle, in rings of three; arrow-shaped leaves. Picture: [arrowhead](references/pictures/arrowhead.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Heuchera** (`heuchera`) *Heuchera*: 0.2–0.28 m tall
  - Look: Rounded, scalloped leaves in a low mound; thin stalks of tiny red bells above. Picture: [heuchera](references/pictures/heuchera.jpg).
  - Movement: Bends with the gusts and sways back at 3.9 Hz (stem rule, 0.28 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **California poppy** (`california-poppy`) *Eschscholzia californica*: 0.2–0.35 m tall
  - Look: Four silky fan-shaped orange petals in a wide cup, darker at the base; ferny grey leaves. Picture: [california-poppy](references/pictures/california-poppy.jpg).
  - Movement: Bends with the gusts and sways back at 3.1 Hz (stem rule, 0.35 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Texas bluebonnet** (`bluebonnet`) *Lupinus texensis*: 0.25–0.4 m tall
  - Look: A stout spike of blue pea flowers with white spots, a white tip; leaves like open hands. Picture: [bluebonnet](references/pictures/bluebonnet.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Rocky Mountain columbine** (`columbine`) *Aquilegia caerulea*: 0.4–0.6 m tall
  - Look: Five spreading pointed sepals, five cupped paler petals, and long thin spurs sweeping back. Picture: [columbine](references/pictures/columbine.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Trillium** (`trillium`) *Trillium grandiflorum*: 0.2–0.32 m tall
  - Look: Three broad pointed petals over three broad leaves in one ring. Picture: [trillium](references/pictures/trillium.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Bee balm** (`bee-balm`) *Monarda didyma*: 0.6–0.9 m tall
  - Look: A shaggy mop of narrow curved red tubes round a dark middle. Picture: [bee-balm](references/pictures/bee-balm.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Blazing star** (`blazing-star`) *Liatris spicata*: 0.6–0.9 m tall
  - Look: A tall purple wand of fluffy tufts, opening from the top; grassy leaves. Picture: [blazing-star](references/pictures/blazing-star.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Butterfly weed** (`butterfly-weed`) *Asclepias tuberosa*: 0.4–0.6 m tall
  - Look: Flat bunches of small orange crowns, petals turned down, five little horns standing up. Picture: [butterfly-weed](references/pictures/butterfly-weed.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Cardinal flower** (`cardinal-flower`) *Lobelia cardinalis*: 0.7–1 m tall
  - Look: A tall spike of scarlet flowers, three narrow lobes hanging and two up. Picture: [cardinal-flower](references/pictures/cardinal-flower.jpg).
  - Movement: Bends with the gusts and sways back at 1.1 Hz (stem rule, 1.00 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Tickseed** (`coreopsis`) *Coreopsis lanceolata*: 0.35–0.5 m tall
  - Look: Broad gold rays with three or four deep teeth, a gold middle of the same colour. Picture: [coreopsis](references/pictures/coreopsis.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Penstemon** (`penstemon`) *Penstemon*: 0.5–0.75 m tall
  - Look: Puffed tubes with two lobes up and three down, in loose tiers up the stem. Picture: [penstemon](references/pictures/penstemon.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Virginia bluebells** (`virginia-bluebells`) *Mertensia virginica*: 0.3–0.45 m tall
  - Look: Clusters of hanging blue trumpets, pink in bud, wide at the mouth. Picture: [virginia-bluebells](references/pictures/virginia-bluebells.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Showy lady’s slipper** (`ladys-slipper`) *Cypripedium reginae*: 0.3–0.45 m tall
  - Look: A round pink pouch under white, spreading petals and hood. Picture: [ladys-slipper](references/pictures/ladys-slipper.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Indian paintbrush** (`paintbrush`) *Castilleja*: 0.25–0.4 m tall
  - Look: Ragged tufts of scarlet bracts, like brushes dipped in paint. Picture: [paintbrush](references/pictures/paintbrush.jpg).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Mexican hat** (`mexican-hat`) *Ratibida columnifera*: 0.4–0.6 m tall
  - Look: A tall grey-green column with a few broad rays hanging from its foot. Picture: [mexican-hat](references/pictures/mexican-hat.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Adam’s needle** (`yucca`) *Yucca filamentosa*: 1–1.3 m tall
  - Look: A tall branching spire of hanging cream bells over a rosette of sword leaves. Picture: [yucca](references/pictures/yucca.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.30 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Mountain laurel** (`mountain-laurel`) *Kalmia latifolia*: 0.8–1.1 m tall
  - Look: Clusters of shallow five-sided cups, ten dark spots inside. Picture: [mountain-laurel](references/pictures/mountain-laurel.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **American lotus** (`american-lotus`) *Nelumbo lutea*: 0.5–0.7 m tall
  - Look: Pale-yellow scooped petals in a wide bowl round a flat-topped gold seed-pod. Picture: [american-lotus](references/pictures/american-lotus.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)

## Flowers: Mexico, Central America & the Caribbean

- **Dahlia** (`dahlia`) *Dahlia*: 0.45–0.65 m tall
  - Look: A full ball: neat, evenly spiralled petals, each rolled into a short scoop, tight at the middle. Picture: [dahlia](references/pictures/dahlia.jpg).
  - Movement: Bends with the gusts and sways back at 1.7 Hz (stem rule, 0.65 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Cosmos** (`cosmos`) *Cosmos bipinnatus*: 0.5–0.75 m tall
  - Look: Eight broad flat petals with a few blunt teeth at the tip, a small gold disc, thread-like leaves. Picture: [cosmos](references/pictures/cosmos.jpg).
  - Movement: Bends with the gusts and sways back at 1.5 Hz (stem rule, 0.75 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Zinnia** (`zinnia`) *Zinnia elegans*: 0.38–0.52 m tall
  - Look: Flat, blunt petals in even rows; a raised cone ringed with small yellow stars. Picture: [zinnia](references/pictures/zinnia.jpg).
  - Movement: Bends with the gusts and sways back at 2.1 Hz (stem rule, 0.52 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Marigold** (`marigold`) *Tagetes*: 0.22–0.32 m tall
  - Look: A crowded pompom of frilled petals; ferny leaves. Picture: [marigold](references/pictures/marigold.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Poinsettia** (`poinsettia`) *Euphorbia pulcherrima*: 0.6–0.9 m tall
  - Look: A flat star of long pointed red bracts in two or three rows, a bunch of tiny yellow cups in the middle. Picture: [poinsettia](references/pictures/poinsettia.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Frangipani** (`frangipani`) *Plumeria rubra*: 0.9–1.2 m tall
  - Look: Five smooth petals overlapping like a pinwheel, white with a yellow heart. Picture: [frangipani](references/pictures/frangipani.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Mexican sunflower** (`tithonia`) *Tithonia rotundifolia*: 0.9–1.2 m tall
  - Look: A row of broad orange-red rays laid flat round a wide gold disc. Picture: [tithonia](references/pictures/tithonia.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Chocolate cosmos** (`chocolate-cosmos`) *Cosmos atrosanguineus*: 0.4–0.6 m tall
  - Look: Eight broad velvety dark-red petals with a crease, a dark dotted disc. Picture: [chocolate-cosmos](references/pictures/chocolate-cosmos.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Tuberose** (`tuberose`) *Agave amica*: 0.7–0.95 m tall
  - Look: Waxy white long-tubed stars in pairs up the stem, pink-tinged buds above. Picture: [tuberose](references/pictures/tuberose.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.95 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Tiger flower** (`tiger-flower`) *Tigridia pavonia*: 0.4–0.55 m tall
  - Look: Three great red petals round a spotted yellow and red bowl; the inner three tiny. Picture: [tiger-flower](references/pictures/tiger-flower.jpg).
  - Movement: Bends with the gusts and sways back at 2.0 Hz (stem rule, 0.55 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Globe amaranth** (`globe-amaranth`) *Gomphrena globosa*: 0.3–0.45 m tall
  - Look: A round papery head of overlapping pointed bracts, two small leaves beneath. Picture: [globe-amaranth](references/pictures/globe-amaranth.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Lantana** (`lantana`) *Lantana camara*: 0.4–0.6 m tall
  - Look: A small dome of flowers in two colours, yellow in the middle and pink outside. Picture: [lantana](references/pictures/lantana.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Mexican bush sage** (`bush-sage`) *Salvia leucantha*: 0.7–0.95 m tall
  - Look: Long arching spikes of velvety purple with small white flowers poking out; narrow grey leaves. Picture: [bush-sage](references/pictures/bush-sage.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.95 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Lobster claw** (`heliconia`) *Heliconia bihai*: 1–1.3 m tall
  - Look: A zigzag of stiff, boat-shaped orange-red bracts, sharply pointed, held out to each side. Picture: [heliconia](references/pictures/heliconia.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.30 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Pride of Barbados** (`peacock-flower`) *Caesalpinia pulcherrima*: 0.9–1.2 m tall
  - Look: Crinkled red petals edged in yellow, very long red stamens; ferny leaves. Picture: [peacock-flower](references/pictures/peacock-flower.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Guaria morada** (`guaria-morada`) *Guarianthe skinneri*: 0.3–0.45 m tall
  - Look: Lilac orchids with broad side petals and a rolled lip, darker with a white throat. Picture: [guaria-morada](references/pictures/guaria-morada.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Floss flower** (`ageratum`) *Ageratum houstonianum*: 0.15–0.25 m tall
  - Look: Small powder-puffs of fine lilac threads in clusters; soft heart-shaped leaves. Picture: [ageratum](references/pictures/ageratum.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Canna** (`canna`) *Canna indica*: 1–1.3 m tall
  - Look: Upright, uneven tongue-like petals, one rolled back; huge paddle leaves. Picture: [canna](references/pictures/canna.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.30 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)

## Flowers: South America

- **Petunia** (`petunia`) *Petunia × hybrida*: 0.18–0.26 m tall
  - Look: A funnel opening to a flat five-sided face, a vein down each lobe. Picture: [petunia](references/pictures/petunia.jpg).
  - Movement: Bends with the gusts and sways back at 4.2 Hz (stem rule, 0.26 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Verbena** (`verbena`) *Verbena bonariensis*: 0.6–0.9 m tall
  - Look: Small tight tufts of tiny flowers on stiff, wiry, branching stems. Picture: [verbena](references/pictures/verbena.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Nasturtium** (`nasturtium`) *Tropaeolum majus*: 0.18–0.26 m tall
  - Look: Five rounded petals, the upper two streaked red, the lower three fringed at the base; round leaves like shields. Picture: [nasturtium](references/pictures/nasturtium.jpg).
  - Movement: Bends with the gusts and sways back at 4.2 Hz (stem rule, 0.26 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Water hyacinth** (`waterhyacinth`) *Pontederia crassipes*: 0.14–0.2 m tall
  - Look: A stout spike of lilac flowers, the top petal with a yellow eye in a blue flame; round glossy leaves. Picture: [waterhyacinth](references/pictures/waterhyacinth.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)
- **Fuchsia** (`fuchsia`) *Fuchsia magellanica*: 0.45–0.65 m tall
  - Look: Four spread red sepals over a rolled purple skirt; long red stamens hanging below. Picture: [fuchsia](references/pictures/fuchsia.jpg).
  - Movement: Bends with the gusts and sways back at 1.7 Hz (stem rule, 0.65 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Passion flower** (`passion-flower`) *Passiflora caerulea*: 0.4–0.6 m tall
  - Look: Ten white petals laid flat, a flat ring of blue, white and purple threads; five gold anthers and three dark clubs above. Picture: [passion-flower](references/pictures/passion-flower.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Peruvian lily** (`alstroemeria`) *Alstroemeria*: 0.5–0.8 m tall
  - Look: Wide flowers with broad outer petals and two narrow upper ones, yellow and streaked. Picture: [alstroemeria](references/pictures/alstroemeria.jpg).
  - Movement: Bends with the gusts and sways back at 1.4 Hz (stem rule, 0.80 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Amaryllis** (`amaryllis`) *Hippeastrum*: 0.45–0.6 m tall
  - Look: Large trumpets, two to four, facing outward from the top of a thick bare stem; curved stamens. Picture: [amaryllis](references/pictures/amaryllis.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Bougainvillea** (`bougainvillea`) *Bougainvillea*: 0.9–1.2 m tall
  - Look: Arching branches smothered in papery bracts, in threes. Picture: [bougainvillea](references/pictures/bougainvillea.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Angel’s trumpet** (`angels-trumpet`) *Brugmansia*: 1–1.3 m tall
  - Look: Long white trumpets hanging straight down, five points curled up at the rim. Picture: [angels-trumpet](references/pictures/angels-trumpet.jpg).
  - Movement: Bends with the gusts and sways back at 0.8 Hz (stem rule, 1.30 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Tuberous begonia** (`begonia`) *Begonia × tuberhybrida*: 0.2–0.32 m tall
  - Look: A many-petalled rosette, tight in the middle like a rose, over large lopsided leaves. Picture: [begonia](references/pictures/begonia.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Anthurium** (`anthurium`) *Anthurium andraeanum*: 0.35–0.5 m tall
  - Look: A shining red heart, nearly flat; a yellow finger standing from its notch; heart-shaped leaves. Picture: [anthurium](references/pictures/anthurium.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Scarlet star** (`bromeliad`) *Guzmania lingulata*: 0.3–0.45 m tall
  - Look: A star of stiff, pointed red bracts with short yellow ones at the middle, in a rosette of strap leaves. Picture: [bromeliad](references/pictures/bromeliad.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Slipper flower** (`slipper-flower`) *Calceolaria*: 0.2–0.32 m tall
  - Look: Yellow pouches like puffed slippers, a small lip above, in loose bunches. Picture: [slipper-flower](references/pictures/slipper-flower.jpg).
  - Movement: Bends with the gusts and sways back at 3.4 Hz (stem rule, 0.32 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/heads.ts](src/world/studies/heads.ts)
- **Cantua** (`cantua`) *Cantua buxifolia*: 0.9–1.2 m tall
  - Look: Long pink-red tubes hanging in bunches, each flared at the mouth; tiny leaves. Picture: [cantua](references/pictures/cantua.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Chilean bellflower** (`copihue`) *Lapageria rosea*: 0.6–0.9 m tall
  - Look: Hanging, waxy, narrow bells of six long overlapping petals, tips turned out. Picture: [copihue](references/pictures/copihue.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Marvel of Peru** (`four-oclock`) *Mirabilis jalapa*: 0.5–0.7 m tall
  - Look: Narrow tubes opening to a flat, five-lobed magenta face; pointed leaves. Picture: [four-oclock](references/pictures/four-oclock.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Scarlet sage** (`scarlet-sage`) *Salvia splendens*: 0.3–0.45 m tall
  - Look: Thick upright spikes, scarlet from bracts to flowers; toothed heart-shaped leaves. Picture: [scarlet-sage](references/pictures/scarlet-sage.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Spider flower** (`cleome`) *Cleome hassleriana*: 0.9–1.2 m tall
  - Look: Four-petalled flowers on long stalks round the stem, very long thread stamens; seed pods below. Picture: [cleome](references/pictures/cleome.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Moss rose** (`moss-rose`) *Portulaca grandiflora*: 0.08–0.12 m tall
  - Look: Ruffled double flowers like tiny roses on low, fleshy stems with needle leaves. Picture: [moss-rose](references/pictures/moss-rose.jpg).
  - Movement: Bends with the gusts and sways back at 9.1 Hz (stem rule, 0.12 m tall), drawn at 1.4 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Giant water lily** (`victoria`) *Victoria amazonica*: 0.1–0.16 m tall
  - Look: Huge round floating leaves with a turned-up rim, crowded edge to edge. Picture: [victoria](references/pictures/victoria.jpg).
  - Movement: Rises, falls and rocks on the ripples, more in a gust.
  - Code: [src/world/studies/water.ts](src/world/studies/water.ts)

## Flowers: Australia, New Zealand & the Pacific

- **Kangaroo paw** (`kangaroo-paw`) *Anigozanthos*: 0.7–1 m tall
  - Look: Red furry stems; a fan of green, curved tubes split at the tip like a paw. Picture: [kangaroo-paw](references/pictures/kangaroo-paw.jpg).
  - Movement: Bends with the gusts and sways back at 1.1 Hz (stem rule, 1.00 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Waratah** (`waratah`) *Telopea speciosissima*: 0.8–1.1 m tall
  - Look: A dome of many small red hooked flowers over a collar of red bracts. Picture: [waratah](references/pictures/waratah.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Banksia** (`banksia`) *Banksia ericifolia*: 0.8–1.1 m tall
  - Look: A tall cylinder of wiry hooked styles in neat rows, orange-red; needle leaves. Picture: [banksia](references/pictures/banksia.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Bottlebrush** (`bottlebrush`) *Callistemon citrinus*: 0.8–1.1 m tall
  - Look: A brush of long bright-red stamens tipped gold, new leaves growing from its end. Picture: [bottlebrush](references/pictures/bottlebrush.jpg).
  - Movement: Bends with the gusts and sways back at 1.0 Hz (stem rule, 1.10 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Golden wattle** (`wattle`) *Acacia pycnantha*: 0.9–1.2 m tall
  - Look: Round, fluffy yellow balls in long bunches; narrow leathery leaves. Picture: [wattle](references/pictures/wattle.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Sturt’s desert pea** (`desert-pea`) *Swainsona formosa*: 0.15–0.25 m tall
  - Look: Pairs of long red petals, one up and one down, with a shining black boss between; grey leaves. Picture: [desert-pea](references/pictures/desert-pea.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Everlasting daisy** (`everlasting`) *Xerochrysum bracteatum*: 0.4–0.6 m tall
  - Look: Several rows of stiff, papery, pointed bracts, opened flat; a wide gold middle. Picture: [everlasting](references/pictures/everlasting.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Billy buttons** (`billy-buttons`) *Craspedia globosa*: 0.4–0.6 m tall
  - Look: A hard round yellow ball, dimpled like a golf ball, on a bare stem. Picture: [billy-buttons](references/pictures/billy-buttons.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Flannel flower** (`flannel-flower`) *Actinotus helianthi*: 0.3–0.5 m tall
  - Look: Woolly white bracts, pointed and flat, green at the tips; a domed greenish middle. Picture: [flannel-flower](references/pictures/flannel-flower.jpg).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Grevillea** (`grevillea`) *Grevillea*: 0.6–0.9 m tall
  - Look: One-sided combs of curled orange styles; finely divided leaves. Picture: [grevillea](references/pictures/grevillea.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Geraldton wax** (`geraldton-wax`) *Chamelaucium uncinatum*: 0.6–0.9 m tall
  - Look: Small round waxy flowers with a dark cup at the middle; needle leaves. Picture: [geraldton-wax](references/pictures/geraldton-wax.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Cooktown orchid** (`cooktown-orchid`) *Dendrobium bigibbum*: 0.3–0.45 m tall
  - Look: Two broad rounded petals and three narrower sepals, lilac, with a small dark lip. Picture: [cooktown-orchid](references/pictures/cooktown-orchid.jpg).
  - Movement: Bends with the gusts and sways back at 2.4 Hz (stem rule, 0.45 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/bold.ts](src/world/studies/bold.ts)
- **Swan River daisy** (`swan-river-daisy`) *Brachyscome iberidifolia*: 0.15–0.25 m tall
  - Look: A dozen blunt violet-blue rays round a small gold disc. Picture: [swan-river-daisy](references/pictures/swan-river-daisy.jpg).
  - Movement: Bends with the gusts and sways back at 4.4 Hz (stem rule, 0.25 m tall), drawn at 1.1 Hz.
  - Code: [src/world/studies/daisies.ts](src/world/studies/daisies.ts)
- **Kōwhai** (`kowhai`) *Sophora microphylla*: 0.9–1.2 m tall
  - Look: Hanging yellow flowers with long forward petals; leaves of many tiny round leaflets. Picture: [kowhai](references/pictures/kowhai.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/spires.ts](src/world/studies/spires.ts)
- **Mount Cook lily** (`mount-cook-lily`) *Ranunculus lyallii*: 0.5–0.7 m tall
  - Look: Many broad overlapping white petals round a big yellow-green middle; round, saucer-like leaves. Picture: [mount-cook-lily](references/pictures/mount-cook-lily.jpg).
  - Movement: Bends with the gusts and sways back at 1.6 Hz (stem rule, 0.70 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/blooms.ts](src/world/studies/blooms.ts)
- **Hebe** (`hebe`) *Veronica speciosa*: 0.4–0.6 m tall
  - Look: Fat tapering spikes of tiny purple flowers, long stamens sticking out; paired leathery leaves. Picture: [hebe](references/pictures/hebe.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Pōhutukawa** (`pohutukawa`) *Metrosideros excelsa*: 0.9–1.2 m tall
  - Look: A dome of long scarlet stamens; leathery grey-green leaves. Picture: [pohutukawa](references/pictures/pohutukawa.jpg).
  - Movement: Bends with the gusts and sways back at 0.9 Hz (stem rule, 1.20 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)
- **Tiaré** (`tiare`) *Gardenia taitensis*: 0.6–0.9 m tall
  - Look: Six to eight white petals laid flat like a propeller; large glossy leaves. Picture: [tiare](references/pictures/tiare.jpg).
  - Movement: Bends with the gusts and sways back at 1.2 Hz (stem rule, 0.90 m tall), drawn at 0.7 Hz.
  - Code: [src/world/studies/shrubs.ts](src/world/studies/shrubs.ts)

## Greenery: Woven into beds

- **Leafy clump** (`leaf-clump`): 0.2–0.3 m tall
  - Look: Round, scalloped leaves overlapping in a low loose mound. Picture: [leaf-clump](references/pictures/leaf-clump.jpg).
  - Movement: Bends with the gusts and sways back at 3.7 Hz (stem rule, 0.30 m tall), drawn at 1.0 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Grass tuft** (`leaf-grass`): 0.25–0.4 m tall
  - Look: A clump of long arching blades with fine, silky plumes standing over it. Picture: [grass](references/pictures/grass.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Bed fern** (`leaf-fern`): 0.3–0.5 m tall
  - Look: Fronds spread like a shuttlecock, each cut into many narrow leaflets that shorten to a point. Picture: [fern](references/pictures/fern.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 2.2 Hz (stem rule, 0.50 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Hosta leaves** (`leaf-hosta`): 0.3–0.5 m tall
  - Look: Overlapping broad pointed leaves with deep ribs from stalk to tip. Picture: [hosta](references/pictures/hosta.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Silver leaves** (`leaf-silver`): 0.15–0.3 m tall
  - Look: Thick, tongue-shaped, white-felted leaves in loose rosettes. Picture: [lambs-ear](references/pictures/lambs-ear.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 5.5 Hz (stem rule, 0.20 m tall), drawn at 1.2 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)
- **Clipped box** (`leaf-box`): 0.3–0.5 m across
  - Look: Small oval leaves in pairs, glossy, packed close; lighter new growth. Picture: [box-ball](references/pictures/box-ball.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 2.7 Hz (stem rule, 0.40 m tall), drawn at 0.9 Hz.
  - Code: [src/world/studies/foliage.ts](src/world/studies/foliage.ts)

## Greenery: Climbers

- **Climbing rose** (`vine-rose`): as tall as what it climbs, up to about 5 m
  - Look: A quartered, many-petalled pink rose; the bloom hangs a little on its stem. Picture: [rose-climber](references/pictures/rose-climber.jpg) (shared).
  - Movement: Held by what it climbs, so it does not sway; it grows a little at a time.
  - Code: [src/world/vines.ts](src/world/vines.ts)
- **Clematis** (`vine-clematis`): as tall as what it climbs, up to about 5 m
  - Look: Six broad pointed petals laid flat, a stripe down each, round a pale brush. Picture: [vine-clematis](references/pictures/vine-clematis.jpg).
  - Movement: Held by what it climbs, so it does not sway; it grows a little at a time.
  - Code: [src/world/vines.ts](src/world/vines.ts)
- **Honeysuckle** (`vine-honeysuckle`): as tall as what it climbs, up to about 5 m
  - Look: A ring of long curved tubes, each split into a wide upper lip and a narrow lower one, stamens far out. Picture: [vine-honeysuckle](references/pictures/vine-honeysuckle.jpg).
  - Movement: Held by what it climbs, so it does not sway; it grows a little at a time.
  - Code: [src/world/vines.ts](src/world/vines.ts)
- **Ivy** (`vine-ivy`): as tall as what it climbs, up to about 5 m
  - Look: Five-pointed leaves with pale veins, lying flat against the bark. Picture: [vine-ivy](references/pictures/vine-ivy.jpg).
  - Movement: Held by what it climbs, so it does not sway; it grows a little at a time.
  - Code: [src/world/vines.ts](src/world/vines.ts)
- **Wisteria** (`vine-wisteria`): as tall as what it climbs, up to about 5 m
  - Look: Hanging bunches of pea flowers, broad at the top and pointed at the foot; leaves of paired leaflets. Picture: [vine-wisteria](references/pictures/vine-wisteria.jpg).
  - Movement: Held by what it climbs, so it does not sway; it grows a little at a time.
  - Code: [src/world/vines.ts](src/world/vines.ts)

## Greenery: The woods

- **Broadleaf tree** (`tree-broadleaf`): 8–11 m in the garden (woodland trees reach 20 m and more)
  - Look: A crown of many rounded masses of leaf with gaps of shadow between them. Picture: [tree-broadleaf](references/pictures/tree-broadleaf.jpg).
  - Movement: Bends with the gusts and sways back at 0.3 Hz (stem rule, 10.00 m tall).
  - Code: [src/world/trees.ts](src/world/trees.ts)
- **Birch** (`tree-birch`): 8–11 m in the garden
  - Look: Slim white trunks; small light leaves in thin, hanging sprays. Picture: [tree-birch](references/pictures/tree-birch.jpg).
  - Movement: Bends with the gusts and sways back at 0.3 Hz (stem rule, 10.00 m tall).
  - Code: [src/world/trees.ts](src/world/trees.ts)
- **Fir** (`tree-pine`): 8–11 m in the garden
  - Look: Branches in tiers that sweep down and up again, ragged at the edges, shadow between. Picture: [tree-pine](references/pictures/tree-pine.jpg).
  - Movement: Bends with the gusts and sways back at 0.3 Hz (stem rule, 10.00 m tall).
  - Code: [src/world/trees.ts](src/world/trees.ts)
- **Bush** (`tree-bush`): 1–2 m
  - Look: Broad leaves held out in layers, light through the edges, dark gaps between. Picture: [tree-bush](references/pictures/tree-bush.jpg).
  - Movement: Bends with the gusts and sways back at 0.3 Hz (stem rule, 10.00 m tall).
  - Code: [src/world/trees.ts](src/world/trees.ts)
- **Wood fern** (`wood-fern`): 0.4–0.8 m tall
  - Look: Fronds spread like a shuttlecock, each cut into many narrow leaflets that shorten to a point. Picture: [fern](references/pictures/fern.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/forestFloor.ts](src/world/forestFloor.ts)
- **Mushrooms** (`mushrooms`): 5–15 cm tall
  - Look: Fly agaric: a scarlet cap, domed then flat, flecked with white; white gills, a skirt on the stem and a swollen foot. Picture: [mushrooms](references/pictures/mushrooms.jpg).
  - Movement: Stands still.
  - Code: [src/world/forestFloor.ts](src/world/forestFloor.ts)

## Greenery: The meadow

- **Meadow daisies** (`meadow-disc`): 0.1–0.3 m tall
  - Look: White rays round a yellow disc, many to a clump, at every height. Picture: [meadow-disc](references/pictures/meadow-disc.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/meadow.ts](src/world/meadow.ts)
- **Meadow cups** (`meadow-cup`): 0.1–0.3 m tall
  - Look: Little glossy yellow cups on thin branching stems, well apart. Picture: [meadow-cup](references/pictures/meadow-cup.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/meadow.ts](src/world/meadow.ts)
- **Meadow bells** (`meadow-bell`): 0.1–0.3 m tall
  - Look: Pale violet bells nodding from hair-thin stems. Picture: [meadow-bell](references/pictures/meadow-bell.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/meadow.ts](src/world/meadow.ts)
- **Meadow sprays** (`meadow-spray`): 0.1–0.3 m tall
  - Look: Flat lacy heads of tiny white flowers above ferny leaves. Picture: [meadow-spray](references/pictures/meadow-spray.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/meadow.ts](src/world/meadow.ts)
- **Lawn speckles** (`meadow-speck`): 1–2 cm across
  - Look: Tiny pale blue faces scattered close over low leaves. Picture: [meadow-speck](references/pictures/meadow-speck.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/wildflowers.ts](src/world/wildflowers.ts)
- **Path clover** (`clover`): 5–12 cm tall
  - Look: Three round leaflets, each with a pale chevron; a ball of small white pea flowers. Picture: [clover](references/pictures/clover.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/edgePlants.ts](src/world/edgePlants.ts)
- **Path daisies** (`path-daisy`): 5–12 cm tall
  - Look: Many white rays in two loose rows, laid flat; a domed yellow disc of tiny buds. Picture: [daisy](references/pictures/daisy.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/edgePlants.ts](src/world/edgePlants.ts)

## Greenery: The pond

- **Lily pad** (`lily-pad`): 15–30 cm across
  - Look: Many rows of narrow white petals opening to a star round a brush of gold stamens. Picture: [waterlily](references/pictures/waterlily.jpg) (shared).
  - Movement: Floats: it stays with the level of the water.
  - Code: [src/world/pondPlants.ts](src/world/pondPlants.ts)
- **Pond lily** (`pond-lily`): 15–30 cm across
  - Look: Many rows of narrow white petals opening to a star round a brush of gold stamens. Picture: [waterlily](references/pictures/waterlily.jpg) (shared).
  - Movement: Floats: it stays with the level of the water.
  - Code: [src/world/pondPlants.ts](src/world/pondPlants.ts)
- **Reeds** (`reeds`): 1–2 m tall
  - Look: Tall flat blades with brown velvet cylinders on stiff stems, a thin spike above each. Picture: [reeds](references/pictures/reeds.jpg).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/pondPlants.ts](src/world/pondPlants.ts)

## Greenery: In the air

- **Blossom petal** (`drift-spring`): 3–4.5 cm in the garden (a cherry petal is about 1.5 cm)
  - Look: Broad pale pink petals, each notched at the tip. Picture: [drift-spring](references/pictures/drift-spring.jpg).
  - Movement: Falls 0.78 m/s in still air (drawn at 0.8 of it), swinging from side to side.
  - Code: [src/world/seasonFx.ts](src/world/seasonFx.ts)
- **Drifting seed** (`drift-summer`): 2.6–3.6 cm
  - Look: Seeds hung under parachutes of fine white hairs. Picture: [drift-summer](references/pictures/drift-summer.jpg).
  - Movement: Drifts on the wind, sinking 0.12 m/s (judged by eye).
  - Code: [src/world/seasonFx.ts](src/world/seasonFx.ts)
- **Falling leaf** (`drift-autumn`): 5–7.5 cm
  - Look: Fallen maple leaves, five pointed lobes, red to gold and curling. Picture: [drift-autumn](references/pictures/drift-autumn.jpg).
  - Movement: Falls 1 m/s in still air (drawn at 0.85 of it), swinging from side to side.
  - Code: [src/world/seasonFx.ts](src/world/seasonFx.ts)

## Creatures: Butterflies

- **Monarch** (`butterfly-monarch`): 95 mm across the wings
  - Look: Orange with thick black veins, a black border holding two rows of white dots. Picture: [butterfly-monarch](references/pictures/butterfly-monarch.jpg).
  - Movement: Beats its wings 10.1 times a second, drawn at 8.4 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Swallowtail** (`butterfly-swallowtail`): 75 mm across the wings
  - Look: Cream and black, veins drawn in black, a blue band and a red spot on the hind wing, a short tail. Picture: [butterfly-swallowtail](references/pictures/butterfly-swallowtail.jpg).
  - Movement: Beats its wings 10.7 times a second, drawn at 8.5 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Blue morpho** (`butterfly-blue-morpho`): 120 mm across the wings
  - Look: Shining blue broadly edged in black, with a row of white dots. Picture: [butterfly-blue-morpho](references/pictures/butterfly-blue-morpho.jpg).
  - Movement: Beats its wings 9.6 times a second, drawn at 8.3 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Painted lady** (`butterfly-painted-lady`): 60 mm across the wings
  - Look: Salmon-orange with black patches, black wingtips spotted white, a row of dots on the hind wing. Picture: [butterfly-painted-lady](references/pictures/butterfly-painted-lady.jpg).
  - Movement: Beats its wings 11.3 times a second, drawn at 8.6 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Cabbage white** (`butterfly-cabbage-white`): 46 mm across the wings
  - Look: White with a dark tip and one or two black spots on the forewing; a dusky body. Picture: [butterfly-cabbage-white](references/pictures/butterfly-cabbage-white.jpg).
  - Movement: Beats its wings 12.0 times a second, drawn at 8.7 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Brimstone** (`butterfly-brimstone`): 67 mm across the wings
  - Look: Pale green-yellow, wings shaped like a leaf with a point on each, one small orange dot. Picture: [butterfly-brimstone](references/pictures/butterfly-brimstone.jpg).
  - Movement: Beats its wings 11.0 times a second, drawn at 8.5 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Orange tip** (`butterfly-orange-tip`): 45 mm across the wings
  - Look: White, the outer half of the forewing orange with a thin dark tip and a small black dot. Picture: [butterfly-orange-tip](references/pictures/butterfly-orange-tip.jpg).
  - Movement: Beats its wings 12.1 times a second, drawn at 8.7 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Peacock** (`butterfly-peacock`): 68 mm across the wings
  - Look: Rust red with four big eyespots, yellow and blue, and a dusky edge. Picture: [butterfly-peacock](references/pictures/butterfly-peacock.jpg).
  - Movement: Beats its wings 11.0 times a second, drawn at 8.5 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Red admiral** (`butterfly-red-admiral`): 54 mm across the wings
  - Look: Black, a red band across each forewing and along the hind edge, white spots at the tip. Picture: [butterfly-red-admiral](references/pictures/butterfly-red-admiral.jpg).
  - Movement: Beats its wings 11.6 times a second, drawn at 8.6 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Common blue** (`butterfly-common-blue`): 32 mm across the wings
  - Look: Violet-blue with a thin black line and a white fringe. Picture: [butterfly-common-blue](references/pictures/butterfly-common-blue.jpg).
  - Movement: Beats its wings 13.1 times a second, drawn at 8.8 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Small copper** (`butterfly-small-copper`): 30 mm across the wings
  - Look: Bright copper forewings with square black spots and a dark border; dark hind wings with a copper band. Picture: [butterfly-small-copper](references/pictures/butterfly-small-copper.jpg).
  - Movement: Beats its wings 13.3 times a second, drawn at 8.9 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)
- **Glasswing** (`butterfly-glasswing`): 58 mm across the wings
  - Look: Clear wings with dark veins and a brown border, a white bar near the tip. Picture: [butterfly-glasswing](references/pictures/butterfly-glasswing.jpg).
  - Movement: Beats its wings 11.4 times a second, drawn at 8.6 a second, through 103°, and glides a fifth of the time.
  - Code: [src/world/butterflies.ts](src/world/butterflies.ts)

## Creatures: Insects

- **Honeybee** (`bee-honeybee`): 13–16 mm long
  - Look: Slim, amber and dark-brown bands, a furry tan thorax, clear veined wings folded back. Picture: [bee-honeybee](references/pictures/bee-honeybee.jpg).
  - Movement: Beats its wings 230 times a second, drawn at 15.7 a second, through 90°. Its hum is that same note.
  - Code: [src/world/bees.ts](src/world/bees.ts)
- **Bumblebee** (`bee-bumblebee`): 15–22 mm long
  - Look: Round and furry: a gold collar, a gold band, a white tail, smoky wings. Picture: [bee-bumblebee](references/pictures/bee-bumblebee.jpg).
  - Movement: Beats its wings 155 times a second, drawn at 14.5 a second, through 116°. Its hum is that same note.
  - Code: [src/world/bees.ts](src/world/bees.ts)
- **Mason bee** (`bee-mason-bee`): 10–13 mm long
  - Look: Rusty fur all over the body, a dark head, long antennae. Picture: [bee-mason-bee](references/pictures/bee-mason-bee.jpg).
  - Movement: Beats its wings 235 times a second, drawn at 15.7 a second, through 100°. Its hum is that same note.
  - Code: [src/world/bees.ts](src/world/bees.ts)
- **Azure damsel** (`dragonfly-azure-damsel`): 35 mm long
  - Look: A needle-thin body, sky blue ringed with black; narrow wings folded along the back. Picture: [dragonfly-azure-damsel](references/pictures/dragonfly-azure-damsel.jpg).
  - Movement: Beats its wings 20 times a second, drawn at 9.6 a second, through 120°, the back pair 120° behind the front.
  - Code: [src/world/dragonflies.ts](src/world/dragonflies.ts)
- **Broad-bodied chaser** (`dragonfly-broad-bodied-chaser`): 45 mm long
  - Look: A broad, flat, powder-blue body, brown thorax, dark patches at the root of each wing. Picture: [dragonfly-broad-bodied-chaser](references/pictures/dragonfly-broad-bodied-chaser.jpg).
  - Movement: Beats its wings 28 times a second, drawn at 10.3 a second, through 85°, the back pair 120° behind the front.
  - Code: [src/world/dragonflies.ts](src/world/dragonflies.ts)
- **Common darter** (`dragonfly-common-darter`): 40 mm long
  - Look: A slender orange-red body, clear wings held forward, a small red spot at each tip. Picture: [dragonfly-common-darter](references/pictures/dragonfly-common-darter.jpg).
  - Movement: Beats its wings 38.7 times a second, drawn at 11.0 a second, through 90.5°, the back pair 120° behind the front.
  - Code: [src/world/dragonflies.ts](src/world/dragonflies.ts)
- **Emperor** (`dragonfly-emperor`): 78 mm long
  - Look: A long blue body with a dark line down it, an apple-green thorax, large clear wings. Picture: [dragonfly-emperor](references/pictures/dragonfly-emperor.jpg).
  - Movement: Beats its wings 38 times a second, drawn at 10.9 a second, through 80°, the back pair 120° behind the front.
  - Code: [src/world/dragonflies.ts](src/world/dragonflies.ts)
- **Fireflies** (`fireflies`): 1–1.5 cm (drawn as a glow)
  - Look: A glow-worm: the last segments of the body shine yellow-green. Picture: [fireflies](references/pictures/fireflies.jpg).
  - Movement: One flash of 0.8 s every 5–7 s, given while it climbs, so the light draws a J.
  - Code: [src/world/nightMagic.ts](src/world/nightMagic.ts)

## Creatures: Birds

- **Robin** (`bird-robin`): 21 cm across the wings, 19 g
  - Look: Orange face and breast edged with grey, olive-brown back, white belly, thin dark beak. Picture: [bird-robin](references/pictures/bird-robin.jpg).
  - Movement: Beats its wings 14.4 times a second, drawn at 9.0 a second (Pennycuick's rule), a few beats and then a bound with the wings shut.
  - Code: [src/world/perchingBirds.ts](src/world/perchingBirds.ts)
- **Blue tit** (`bird-blue-tit`): 19 cm across the wings, 11 g
  - Look: A blue cap, white cheeks, a dark line through the eye, yellow breast, blue wings. Picture: [bird-blue-tit](references/pictures/bird-blue-tit.jpg).
  - Movement: Beats its wings 14.0 times a second, drawn at 8.9 a second (Pennycuick's rule), a few beats and then a bound with the wings shut.
  - Code: [src/world/perchingBirds.ts](src/world/perchingBirds.ts)
- **Sparrow** (`bird-sparrow`): 22 cm across the wings, 31 g
  - Look: Grey crown, chestnut behind the eye, a black bib, streaked brown wings, a stout beak. Picture: [bird-sparrow](references/pictures/bird-sparrow.jpg).
  - Movement: Beats its wings 16.0 times a second, drawn at 9.2 a second (Pennycuick's rule), a few beats and then a bound with the wings shut.
  - Code: [src/world/perchingBirds.ts](src/world/perchingBirds.ts)
- **Goldfinch** (`bird-goldfinch`): 23 cm across the wings, 17 g
  - Look: A red face, white cheeks, black crown; a broad gold bar on black wings; long pale beak. Picture: [bird-goldfinch](references/pictures/bird-goldfinch.jpg).
  - Movement: Beats its wings 11.8 times a second, drawn at 8.6 a second (Pennycuick's rule), a few beats and then a bound with the wings shut.
  - Code: [src/world/perchingBirds.ts](src/world/perchingBirds.ts)
- **Blackbird** (`bird-blackbird`): 36 cm across the wings, 100 g
  - Look: All black with a gold beak and a gold ring round the eye; a long tail. Picture: [bird-blackbird](references/pictures/bird-blackbird.jpg).
  - Movement: Beats its wings 11.2 times a second, drawn at 8.5 a second (Pennycuick's rule), a few beats and then a bound with the wings shut.
  - Code: [src/world/perchingBirds.ts](src/world/perchingBirds.ts)
- **Ruby-throated hummingbird** (`hummingbird-ruby-throated`): 7–9 cm long, 8–11 cm across the wings
  - Look: Green back, a throat that shines ruby over a white breast; a needle beak. Picture: [hummingbird-ruby-throated](references/pictures/hummingbird-ruby-throated.jpg).
  - Movement: Beats its wings 41 times a second, drawn at 11.1 a second, through 112°, hovering or darting alike. (Measured on the rufous; used for all four.)
  - Code: [src/world/hummingbirds.ts](src/world/hummingbirds.ts)
- **Violet-green hummingbird** (`hummingbird-violet-green`): 7–9 cm long, 8–11 cm across the wings
  - Look: Glittering green with a violet patch on the breast and at the ear. Picture: [hummingbird-violet-green](references/pictures/hummingbird-violet-green.jpg).
  - Movement: Beats its wings 41 times a second, drawn at 11.1 a second, through 112°, hovering or darting alike. (Measured on the rufous; used for all four.)
  - Code: [src/world/hummingbirds.ts](src/world/hummingbirds.ts)
- **Rufous hummingbird** (`hummingbird-rufous`): 7–9 cm long, 8–11 cm across the wings
  - Look: Rust orange all over, a flaming orange-red throat, white upper breast. Picture: [hummingbird-rufous](references/pictures/hummingbird-rufous.jpg).
  - Movement: Beats its wings 41 times a second, drawn at 11.1 a second, through 112°, hovering or darting alike. (Measured on the rufous; used for all four.)
  - Code: [src/world/hummingbirds.ts](src/world/hummingbirds.ts)
- **Emerald hummingbird** (`hummingbird-emerald`): 7–9 cm long, 8–11 cm across the wings
  - Look: Emerald all over, a blue-green throat, a red beak with a dark tip. Picture: [hummingbird-emerald](references/pictures/hummingbird-emerald.jpg).
  - Movement: Beats its wings 41 times a second, drawn at 11.1 a second, through 112°, hovering or darting alike. (Measured on the rufous; used for all four.)
  - Code: [src/world/hummingbirds.ts](src/world/hummingbirds.ts)
- **Bird overhead** (`bird-overhead`): about 0.25 m long, drawn 2.1 times life
  - Look: Wings spread and swept, feather tips parted, the tail fanned. Picture: [bird-overhead](references/pictures/bird-overhead.jpg).
  - Movement: Beats its wings 11.2 times a second, drawn at 8.5 a second, as a blackbird does, and glides between.
  - Code: [src/world/flyingBirds.ts](src/world/flyingBirds.ts)

## Creatures: Ducks

- **Drake** (`duck-drake`): 50–65 cm long, 81–98 cm across the wings
  - Look: Glossy green head, a white collar, chestnut breast, pale grey sides, black tail with curled feathers, yellow bill. Picture: [duck-drake](references/pictures/duck-drake.jpg).
  - Movement: Swims no faster than its hull speed, 0.72 m/s; flies at 7.4 beats a second (Pennycuick's rule).
  - Code: [src/world/ducks.ts](src/world/ducks.ts)
- **Hen** (`duck-hen`): 50–65 cm long, 81–98 cm across the wings
  - Look: Mottled brown all over, a dark line through the eye, an orange bill, a blue patch edged with white on the wing. Picture: [duck-hen](references/pictures/duck-hen.jpg).
  - Movement: Swims no faster than its hull speed, 0.72 m/s; flies at 7.4 beats a second (Pennycuick's rule).
  - Code: [src/world/ducks.ts](src/world/ducks.ts)
- **White duck** (`duck-white`): 50–65 cm long, 81–98 cm across the wings
  - Look: Pure white, an orange bill and orange legs, body held level. Picture: [duck-white](references/pictures/duck-white.jpg).
  - Movement: Swims no faster than its hull speed, 0.72 m/s; flies at 7.4 beats a second (Pennycuick's rule).
  - Code: [src/world/ducks.ts](src/world/ducks.ts)
- **Duckling** (`duck-chick`): about 15 cm long
  - Look: Dark brown down above, yellow below, a dark line through the eye. Picture: [duck-chick](references/pictures/duck-chick.jpg).
  - Movement: Paddles 3.78 strokes a second, its head nodding in time.
  - Code: [src/world/ducks.ts](src/world/ducks.ts)
- **White duckling** (`duck-whitechick`): about 15 cm long
  - Look: All-over yellow down and a pinkish bill (the one on the left). Picture: [duck-whitechick](references/pictures/duck-whitechick.jpg).
  - Movement: Paddles 3.78 strokes a second, its head nodding in time.
  - Code: [src/world/ducks.ts](src/world/ducks.ts)

## Creatures: Bunnies

- **Bunny** (`bunny`): 36–38 cm long
  - Look: A rounded back, big haunches, long ears held up, a dark eye set at the side, a grizzled coat. Picture: [bunny](references/pictures/bunny.jpg).
  - Movement: Leaps as a thrown thing does: t seconds in the air carry it g·t²/8 high.
  - Code: [src/world/bunnies.ts](src/world/bunnies.ts)
- **Baby bunny** (`bunny-baby`): about 20 cm long
  - Look: A short round body, ears shorter than the head is long. Picture: [bunny-baby](references/pictures/bunny-baby.jpg).
  - Movement: Leaps as a thrown thing does: t seconds in the air carry it g·t²/8 high.
  - Code: [src/world/bunnies.ts](src/world/bunnies.ts)

## Creatures: Fish

- **Golden orange koi** (`fish-1`): 40–60 cm long
  - Look: A long, rounded back seen from above, side fins spread like fans, a forked tail that sways. Picture: [fish-1](references/pictures/fish-1.jpg).
  - Movement: Beats its tail once for each 0.7 of its length it swims, sweeping 0.2 of its length from side to side.
  - Code: [src/world/fish.ts](src/world/fish.ts)
- **White koi with red** (`fish-2`): 40–60 cm long
  - Look: White with sharp-edged patches of red-orange along the back. Picture: [fish-2](references/pictures/fish-2.jpg).
  - Movement: Beats its tail once for each 0.7 of its length it swims, sweeping 0.2 of its length from side to side.
  - Code: [src/world/fish.ts](src/world/fish.ts)
- **Yellow koi** (`fish-3`): 40–60 cm long
  - Look: Clear yellow with a net of scales, paler fins, short barbels. Picture: [fish-3](references/pictures/fish-3.jpg).
  - Movement: Beats its tail once for each 0.7 of its length it swims, sweeping 0.2 of its length from side to side.
  - Code: [src/world/fish.ts](src/world/fish.ts)
- **White koi, red and black** (`fish-4`): 40–60 cm long
  - Look: White with sharp-edged patches of red-orange along the back. Picture: [fish-2](references/pictures/fish-2.jpg) (shared).
  - Movement: Beats its tail once for each 0.7 of its length it swims, sweeping 0.2 of its length from side to side.
  - Code: [src/world/fish.ts](src/world/fish.ts)

## Built things: Buildings

- **The cottage** (`cottage`): about 6 m to the ridge
  - Look: A shingled cottage with a porch; greenery crowding the door and arch, thickest low down. Picture: [cottage-climbers](references/pictures/cottage-climbers.jpg) (shared).
  - Movement: Stands still; the smoke rises from its chimney and leans with the wind.
  - Code: [src/world/cottage/](src/world/cottage/)
- **The cottage in flower** (`cottage-climbers`): about 6 m to the ridge
  - Look: A shingled cottage with a porch; greenery crowding the door and arch, thickest low down. Picture: [cottage-climbers](references/pictures/cottage-climbers.jpg).
  - Movement: Stands still; the smoke rises from its chimney and leans with the wind.
  - Code: [src/world/cottage/](src/world/cottage/)
- **Gazebo** (`gazebo`): life size, judged by eye
  - Look: Slim posts, a pointed many-sided roof with a finial, open sides, set down in the grass. Picture: [gazebo](references/pictures/gazebo.jpg).
  - Movement: Stands still.
  - Code: [src/world/props.ts](src/world/props.ts)

## Built things: Decorations

- **Bench** (`bench`): life size, judged by eye
  - Look: A curved wooden back with upright slats, set among plants. Picture: [bench](references/pictures/bench.jpg).
  - Movement: Stands still.
  - Code: [src/world/props.ts](src/world/props.ts)
- **Lantern** (`lantern`): life size, judged by eye
  - Look: A lamp on a slim post, standing over the lawn. Picture: [lantern](references/pictures/lantern.jpg).
  - Movement: Stands still.
  - Code: [src/world/props.ts](src/world/props.ts)
- **Birdhouse** (`birdhouse`): life size, judged by eye
  - Look: Plain boards, a roof that overhangs the front, a round hole near the top. Picture: [birdhouse](references/pictures/birdhouse.jpg).
  - Movement: Stands still.
  - Code: [src/world/props.ts](src/world/props.ts)
- **Flag** (`flag`): life size, judged by eye
  - Look: Held along one side only; the cloth hangs in folds from the upper corner. Picture: [flag](references/pictures/flag.jpg).
  - Movement: A simulated cloth; its ripple runs at f = 0.2 · wind / sweep.
  - Code: [src/world/flag.ts](src/world/flag.ts)
- **Wind chimes** (`chimes`): tubes 28–48 cm
  - Look: Tubes hung on strings, each a little shorter than the last. Picture: **none yet**.
  - Movement: Each tube swings as a pendulum. Its length sets its note, f ∝ 1/L², with the overtones of a free tube.
  - Code: [src/world/chimes.ts](src/world/chimes.ts)

## Built things: Fences and edgings

- **Picket fence** (`fence-picket`): fences about 1 m, edgings about 0.3 m
  - Look: White upright boards with gaps between, cast a little unevenly along the slope. Picture: [fence-picket](references/pictures/fence-picket.jpg).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Rustic fence** (`fence-rustic`): fences about 1 m, edgings about 0.3 m
  - Look: Rough split rails, silvered by weather, no two the same thickness. Picture: [fence-rustic](references/pictures/fence-rustic.jpg).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Hedge** (`fence-hedge`): hedge about 1 m, edging about 0.3 m
  - Look: Small oval leaves in pairs, glossy, packed close; lighter new growth. Picture: [box-ball](references/pictures/box-ball.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Dry stone wall** (`fence-wall`): fences about 1 m, edgings about 0.3 m
  - Look: Flat uneven stones laid without mortar, dark gaps, plants rooted in the joints. Picture: [fence-wall](references/pictures/fence-wall.jpg).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Box edging** (`fence-box-edge`): hedge about 1 m, edging about 0.3 m
  - Look: Small oval leaves in pairs, glossy, packed close; lighter new growth. Picture: [box-ball](references/pictures/box-ball.jpg) (shared).
  - Movement: Bends with the gusts and sways back at 1.8 Hz (stem rule, 0.60 m tall), drawn at 0.8 Hz.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Stone edging** (`fence-stone-edge`): fences about 1 m, edgings about 0.3 m
  - Look: Flat uneven stones laid without mortar, dark gaps, plants rooted in the joints. Picture: [fence-wall](references/pictures/fence-wall.jpg) (shared).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Brick edging** (`fence-brick-edge`): fences about 1 m, edgings about 0.3 m
  - Look: Bricks laid close in rows, each a slightly different red, edges worn. Picture: [fence-brick-edge](references/pictures/fence-brick-edge.jpg).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Willow edging** (`fence-willow-edge`): fences about 1 m, edgings about 0.3 m
  - Look: A basket, for its weave: each strip passes over one upright and under the next, and the next row does the opposite. Picture: [fence-willow-edge](references/pictures/fence-willow-edge.jpg).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)
- **Little picket edging** (`fence-picket-edge`): fences about 1 m, edgings about 0.3 m
  - Look: White upright boards with gaps between, cast a little unevenly along the slope. Picture: [fence-picket](references/pictures/fence-picket.jpg) (shared).
  - Movement: Stands still.
  - Code: [src/world/fences.ts](src/world/fences.ts)

## Built things: Ponds and paths

- **Footbridge** (`bridge`): life size, judged by eye
  - Look: Plank deck, simple log posts and rails, stepping up onto it. Picture: [bridge](references/pictures/bridge.jpg).
  - Movement: Stands still.
  - Code: [src/game/bridgeBuilder.ts](src/game/bridgeBuilder.ts)
- **Stone path** (`path`): life size, judged by eye
  - Look: Flat stones of every size and shape, turf and earth showing between them. Picture: [path](references/pictures/path.jpg).
  - Movement: Stands still.
  - Code: [src/world/stones.ts](src/world/stones.ts)
- **Pond** (`pond`): as large as it is dug
  - Look: Dark still water, reeds crowding the edge, trees mirrored. Picture: [pond](references/pictures/pond.jpg).
  - Movement: Small waves run with the wind, and rings spread from whatever touches it (speeds judged by eye).
  - Code: [src/world/pond.ts](src/world/pond.ts)
- **Lawn** (`lawn`): life size, judged by eye
  - Look: Blades leaning every way, light tips over a darker base. Picture: [lawn](references/pictures/lawn.jpg).
  - Movement: Bends with each gust as it passes over.
  - Code: [src/world/grass.ts](src/world/grass.ts)

## Built things: Stones

- **Stepping stone** (`stone-step`): life size, judged by eye
  - Look: Flat stones of every size and shape, turf and earth showing between them. Picture: [path](references/pictures/path.jpg) (shared).
  - Movement: Stands still.
  - Code: [src/world/stones.ts](src/world/stones.ts)
- **Shore stone** (`stone-shore`): life size, judged by eye
  - Look: Rounded, uneven stones tumbled along the bank down into the water. Picture: [stone-shore](references/pictures/stone-shore.jpg).
  - Movement: Stands still.
  - Code: [src/world/stones.ts](src/world/stones.ts)
- **Boulder** (`boulder`): life size, judged by eye
  - Look: A rounded back, patched with pale lichen, moss creeping up from below. Picture: [boulder](references/pictures/boulder.jpg).
  - Movement: Stands still.
  - Code: [src/world/boulders.ts](src/world/boulders.ts)

# The maths of movement

"Measured" is a published figure, "derived" is worked out from published figures, and "estimated" is judged by eye or scaled from a relative because no figure was found.

### Butterfly

- wing angle(t) = middle + amplitude · sin(2π f t)
- f = 12.04 · (span / 46 mm)^-0.24, a line through the two species measured (monarch and cabbage white)
- height rises on the downstroke and sinks between beats; about a fifth of the time it glides

| Figure | Value | How we know | From |
|---|---|---|---|
| beatOfWhite | 12.04 Hz | measured | [PNAS, article 0807223105 (Pieris rapae with and without scales on its hind wings)](https://doi.org/10.1073/pnas.0807223105) |
| spanOfWhite | 46 mm | estimated | No figure found: judged by eye, or scaled from a relative |
| beatBySpan | -0.24 power | derived | [PNAS, article 0807223105 (Pieris rapae with and without scales on its hind wings)](https://doi.org/10.1073/pnas.0807223105); [NSF public access record 10232733 (monarch free flight)](https://par.nsf.gov/biblio/10232733) |
| stroke | 103 degrees, top to bottom | measured | Dudley 1990, J. Exp. Biol. 150:37 (37 butterflies of Panama) |
| gliding | 0.2 share of the time | measured | [arXiv 2404.16985 (cabbage white flight, glides)](https://arxiv.org/abs/2404.16985) |
| cruise | 1.1 m/s | measured | Dudley 1990, J. Exp. Biol. 150:37 (37 butterflies of Panama) |
| span:monarch | 95 mm | measured | Wikipedia, the page for the species (sizes) |
| span:swallowtail | 75 mm | measured | Wikipedia, the page for the species (sizes) |
| span:blue morpho | 120 mm | measured | Wikipedia, the page for the species (sizes) |
| span:painted lady | 60 mm | estimated | No figure found: judged by eye, or scaled from a relative |
| span:cabbage white | 46 mm | estimated | No figure found: judged by eye, or scaled from a relative |
| span:brimstone | 67 mm | measured | Wikipedia, the page for the species (sizes) |
| span:orange tip | 45 mm | estimated | No figure found: judged by eye, or scaled from a relative |
| span:peacock | 68 mm | measured | Wikipedia, the page for the species (sizes) |
| span:red admiral | 54 mm | measured | Wikipedia, the page for the species (sizes) |
| span:common blue | 32 mm | measured | Wikipedia, the page for the species (sizes) |
| span:small copper | 30 mm | estimated | No figure found: judged by eye, or scaled from a relative |
| span:glasswing | 58 mm | measured | Wikipedia, the page for the species (sizes) |

### Bee

- wing angle(t) = amplitude · sin(2π f t)
- the hum's pitch is the wingbeat itself: buzz = f
- f ∝ mass^(-1/4) between bees of one build

| Figure | Value | How we know | From |
|---|---|---|---|
| beat:honeybee | 230 Hz | measured | Altshuler et al. 2005, PNAS (hovering honeybees) |
| stroke:honeybee | 90 degrees | measured | Altshuler et al. 2005, PNAS (hovering honeybees) |
| beat:bumblebee | 155 Hz | measured | J. Exp. Biol. 208:447, citing Dudley & Ellington 1990 (bumblebees) |
| stroke:bumblebee | 116 degrees | measured | J. Exp. Biol. 208:447, citing Dudley & Ellington 1990 (bumblebees) |
| beat:mason bee | 235 Hz | estimated | No figure found: judged by eye, or scaled from a relative |
| stroke:mason bee | 100 degrees | estimated | No figure found: judged by eye, or scaled from a relative |

### Dragonfly

- fore wing(t) = A · sin(2π f t)
- hind wing(t) = A · sin(2π f t + phase)
- a damselfly beats slower and wider than a dragonfly

| Figure | Value | How we know | From |
|---|---|---|---|
| beat:emperor | 38 Hz | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| stroke:emperor | 80 degrees | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| beat:common darter | 38.7 Hz | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| stroke:common darter | 90.5 degrees | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| beat:broad-bodied chaser | 28 Hz | estimated | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| stroke:broad-bodied chaser | 85 degrees | estimated | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| beat:azure damsel | 20 Hz | estimated | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/); Wakeling & Ellington 1997 (dragonfly and damselfly flight) |
| stroke:azure damsel | 120 degrees | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |
| phase | 120 degrees, hind behind fore | measured | [Aracheloff et al. 2024 (kinematics of dragonflies and damselflies)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11496952/) |

### Hummingbird

- wing angle(t) = A · sin(2π f t), the same at every speed from 0 to 12 m/s
- the tip draws a figure of eight

| Figure | Value | How we know | From |
|---|---|---|---|
| beat | 41 Hz | measured | [Tobalske et al. 2007 (rufous hummingbird, 0 to 12 m/s)](https://doi.org/10.1242/jeb.005686) |
| stroke | 112 degrees | measured | [Tobalske et al. 2007 (rufous hummingbird, 0 to 12 m/s)](https://doi.org/10.1242/jeb.005686); [PMC4233705 (ruby-throated hummingbird, stroke in hovering)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4233705/) |
| humHarmonic | 4 th harmonic (what a phone can sound) | estimated | No figure found: judged by eye, or scaled from a relative |

### Songbird

- f = m^(3/8) · g^(1/2) · b^(-23/24) · S^(-1/3) · ρ^(-3/8)
- wing area S = b² / aspect ratio
- small birds bound: a few beats, then the wings shut for a moment, again and again

| Figure | Value | How we know | From |
|---|---|---|---|
| aspect | 5.2 span² / area | estimated | No figure found: judged by eye, or scaled from a relative |
| flapping | 0.6 share of the time | measured | Tobalske, Peacock & Dial 1999, J. Exp. Biol. 202:1725 (flap-bounding zebra finches) |
| beatsPerBound | 4.5 beats | measured | Tobalske, Peacock & Dial 1999, J. Exp. Biol. 202:1725 (flap-bounding zebra finches) |
| mass:robin | 0.019 kg | measured | Wikipedia, the page for the species (sizes) |
| span:robin | 0.21 m | measured | Wikipedia, the page for the species (sizes) |
| mass:blue tit | 0.011 kg | measured | Wikipedia, the page for the species (sizes) |
| span:blue tit | 0.188 m | measured | Wikipedia, the page for the species (sizes) |
| mass:sparrow | 0.031 kg | measured | Wikipedia, the page for the species (sizes) |
| span:sparrow | 0.22 m | measured | Wikipedia, the page for the species (sizes) |
| mass:goldfinch | 0.0165 kg | measured | Wikipedia, the page for the species (sizes) |
| span:goldfinch | 0.23 m | measured | Wikipedia, the page for the species (sizes) |
| mass:blackbird | 0.1 kg | measured | Wikipedia, the page for the species (sizes) |
| span:blackbird | 0.36 m | estimated | No figure found: judged by eye, or scaled from a relative |

### Duck

- hull speed = sqrt(g · L / 2π): a floating body gets no faster by paddling harder
- wingbeat by the same rule as the songbirds

| Figure | Value | How we know | From |
|---|---|---|---|
| waterline | 0.33 m | measured | Aigeldinger & Fish 1995, J. Exp. Biol. 198:1567 (ducklings and hull speed) |
| paddleChick | 3.78 Hz | measured | Aigeldinger & Fish 1995, J. Exp. Biol. 198:1567 (ducklings and hull speed) |
| mass | 1.1 kg | measured | Wikipedia, the page for the species (sizes) |
| span | 0.9 m | measured | Wikipedia, the page for the species (sizes) |
| aspect | 9 span² / area | estimated | No figure found: judged by eye, or scaled from a relative |

### Fish

- speed U = 0.7 · L · f, so tail beat f = U / (0.7 L)
- tail sweep, side to side = 0.2 · L
- y(x, t) = A(x) · sin(2π f t − k x), growing toward the tail

| Figure | Value | How we know | From |
|---|---|---|---|
| stride | 0.7 body lengths a beat | measured | [Sanchez-Rodriguez et al. 2023 (scaling of undulatory swimming)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10492801/) |
| sweep | 0.2 body lengths | measured | [Sanchez-Rodriguez et al. 2023 (scaling of undulatory swimming)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10492801/) |
| idle | 0.45 Hz, holding still | estimated | No figure found: judged by eye, or scaled from a relative |

### Bunny

- a leap is a throw: height = g · t² / 8 for t seconds in the air

| Figure | Value | How we know | From |
|---|---|---|---|
| nose | 2.5 twitches a second, at most | estimated | No figure found: judged by eye, or scaled from a relative |
| gravity | 9.81 m/s² | measured | Standard physics, derived rather than looked up |

### Stem

- real sway f = 1.37 Hz · (0.8 m / height), never below a tall tree's 0.26 Hz
- a stem is a cantilever: the taller, the slower it sways back

| Figure | Value | How we know | From |
|---|---|---|---|
| cereal | 1.37 Hz | measured | Published mean for cereal stems (noted while reading; the paper itself was not kept) |
| cerealHeight | 0.8 m | estimated | No figure found: judged by eye, or scaled from a relative |
| tree | 0.26 Hz | measured | Jackson et al. 2019 (tree sway); Moore & Maguire 2004, Trees 18:195 (natural frequency of 602 trees) |
| calm | 0.6 Hz: anything quicker is drawn gentler, 0.6 · (f / 0.6)^0.3 | estimated | No figure found: judged by eye, or scaled from a relative |

### Falling

- below a Froude number of 0.67 a falling sheet flutters side to side; above it, it tumbles
- drifts at a steady speed once air drag matches its weight

| Figure | Value | How we know | From |
|---|---|---|---|
| petal | 0.78 m/s | derived | Andersen, Pesavento & Wang 2005 (falling plates and cards) |
| leaf | 1 m/s | measured | Andersen, Pesavento & Wang 2005 (falling plates and cards) |
| swing | 0.5 of its fall speed, side to side | estimated | No figure found: judged by eye, or scaled from a relative; Belmonte et al. 1998 (from flutter to tumble) |
| rate | 1.1 swings a second | estimated | No figure found: judged by eye, or scaled from a relative |

### Firefly

- one flash every 5 to 7 s, given while climbing: the light draws a J

| Figure | Value | How we know | From |
|---|---|---|---|
| every | 5 – 7 s | measured | Descriptions of Photinus pyralis courtship (big dipper firefly) |
| flash | 0.8 s | measured | Descriptions of Photinus pyralis courtship (big dipper firefly) |
| rise | 0.35 m | estimated | No figure found: judged by eye, or scaled from a relative |

### Rain

- V = 9.65 − 10.3 · e^(−0.6 D) m/s, for a drop D mm across

| Figure | Value | How we know | From |
|---|---|---|---|
| drops | 1.2 – 2.6 mm | estimated | No figure found: judged by eye, or scaled from a relative |

### Flag

- flutter f = St · U / A, with St about 0.2
- the cloth itself is simulated thread by thread

| Figure | Value | How we know | From |
|---|---|---|---|
| strouhal | 0.2  | measured | [arXiv 2602.06237 (flapping flags)](https://arxiv.org/abs/2602.06237) |
| sweep | 0.18 m | estimated | No figure found: judged by eye, or scaled from a relative |
| wind | 1 – 4 m/s, calm to gust | estimated | No figure found: judged by eye, or scaled from a relative |

### Chimes

- a free tube rings at f ∝ 1 / L², with overtones 1 : 2.76 : 5.40 : 8.93
- each tube swings as a pendulum, ω = sqrt(g / L)

| Figure | Value | How we know | From |
|---|---|---|---|
| longest | 0.48 m | estimated | No figure found: judged by eye, or scaled from a relative |
| overtones | 1 – 2.76 – 5.4 – 8.93 × the lowest | derived | Standard physics, derived rather than looked up |
