# Planting beside the Abdus Salam Library

[Walk south from Sherfield](https://imperial-simulator.pages.dev/#library-walk) past the glazed library entrance. At the south door, turn to face Imperial College Road. The long planted wall is on the lawn side of the pavement.

## References

- The [southward Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498295,-0.1775582&heading=161.56&pitch=-7&fov=90) shows the raised grey-brown brick planter, projecting coping, shrubs hanging over its edge and tufts of straw-coloured grass. The wide path passes close to the ground-floor glazing. The earlier simulator placed its largest shrubs across this path.
- [Imperial’s account of the plaza works](https://www.imperial.ac.uk/news/232014/imperial-unveils-revitalised-green-space-heart/) shows the newer steps and slatted seating. The [view across the lawn](https://www.imperial.ac.uk/stories/my-imperial-story-ifeoluwa/) and [library exterior](https://www.ictp.it/news/2024/1/celebrating-abdus-salam) help place the planting relative to the entrance and the glazed base.
- The [2025 entrance photograph](https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg) shows the projection above the paved forecourt. The two short approaches on either side remain open.

## Position and limits

The retaining edge follows the mapped wall between (−63.1, 10.1) and (−60.0, 37.7) metres east and south of Queen’s Tower. This places the long bed between the path and the lawn. The number of brick courses, plant species, colours, short planting return towards the road, seats and litter bins are estimates. Ground level varies along the wall, exposing a different amount of the bottom courses. The seat frames face east. Their feet are set individually against the slope.

The [forecourt geometry](../web/src/lawn.js) shares existing material batches. The brick faces and grass blades use vertex colours. The shrubs reuse the campus foliage renderer. Run `node --test tests/libraryGarden.test.mjs` to check that the walk stays clear of foliage, the retaining wall follows the survey, and the seat tops meet the rendered slats at both quality settings.
