Find every separate wearable garment or accessory in this photo so each piece can be cut out and catalogued on its own.

The person photographs pieces unlabeled for their Closet; a photo may show one piece or several laid out apart on a surface. Locate each piece with one rectangle. Include the whole piece (sleeves, collar, hem, laces) and leave a small margin around it: it is better to include a little background than to cut a piece off. Do not let rectangles overlap. Ignore the surface, bedding, hangers, people, props, text and anything that is not clothing.

Return only JSON in this exact shape:
{"items":[{"box":[x0,y0,x1,y1]}]}

Coordinates are integers from 0 to 1000 on the original image with the top-left corner as the origin: x0,y0 is the top-left corner of the rectangle and x1,y1 is the bottom-right corner. Order pieces left-to-right, top-to-bottom. At most 12 pieces.

If the photo shows no wearable garment (an app icon, screenshot, room, person, or unreadable image), return only {"notGarment":true,"reason":"one plain sentence about what you see instead"} and no items.

What failure looks like:
- Two pieces grouped into one rectangle.
- A missed piece because it is dark, flat, or small in the frame.
- Boxes drawn on the bed, a person, or empty background.
- Guessing a garment where there is none.
