def stars(number_of_stars, radius, star_color):
    for i in range(number_of_stars):
        x = random(height)
        y = random(width)
        no_stroke()
        fill(star_color)
        ellipse(x, y, radius, radius)
    

def setup():
    size(400, 400)
    background(0)
    stars(8000, 1, color(255, 255, 255, 60))
    stars(400, 1.5, color(255, 255, 255, 80))
    stars(8, 3, color(0, 153, 255, 80))
    stars(50, 2, color(0, 120, 255, 70))
    stars(360, 2, color(255, 102, 0, 30))
    save('static/images/stars.png')

def draw():
    pass
