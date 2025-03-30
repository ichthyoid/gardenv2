---
date: 2025-03-18
title: Stars
draft: false
author:
  - Max
tags:
  - website
---
# Stars
the only star i need is you ;)

unfortunately my vision for this website requires many, enough to fill the sky above this site. i set out with two basic criteria: public domain, and tileable. when, patience exhausted after a grueling five minute google search, i failed to find something satisfactory, i decided the only reasonable* solution was to make my own (why let someone else do it when i can do it worse myself?).

the final code, included for completeness and to make any programmer's eyes bleed:

```python
import py5

def stars(number_of_stars, radius, star_color):
    for i in range(number_of_stars):
        x = py5.random(py5.height)
        y = py5.random(py5.width)
        no_stroke()
        py5.fill(star_color)
        py5.ellipse(x, y, radius, radius)

def setup():
    py5.size(400, 400)
    py5.background(0)
    stars(8000, 1, color(255, 255, 255, 60))
    stars(400, 1.5, color(255, 255, 255, 80))
    stars(8, 3, color(0, 153, 255, 80))
    stars(50, 2, color(0, 120, 255, 70))
    stars(360, 2, color(255, 102, 0, 30))
    py5.save('stars.png')
```

and added to the css file with

```css
body {
	background-image:url('/images/stars.png');
}
```