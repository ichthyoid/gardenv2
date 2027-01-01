---
title: Wrapped FAQ
date: 2026-12-19
author:
 - Max
tags:
 - tech
 - ao3
---
# FAQ

## Where did this idea come from?

This project started as a rewrite of [soupbanana's](https://github.com/soupbanana/AO3_wrapped) [AO3 wrapped](https://colab.research.google.com/drive/1kziFkOTSIKvor8QJCzcugXPWNGR9TL5J), available [here](/ao3/ao3_wrapped).

## What is a bookmarklet? Why use one?

[Bookmarklets](https://en.wikipedia.org/wiki/Bookmarklet) run a series of javascript commands stored in a bookmark's url.
The main advantages are: you can easily inspect every line of code that your browser will run, you don't have to input your username/password, and your activity doesn't look like a bot scraper.

## Where does the bookmarklet store data?

Work data from previous pages is kept in [session storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) encoded as base64 to ensure special characters are preserved.
Session storage is reserved by your browser for a specific tab, so no data leaves your device and all data is lost when you close that tab.

## Which browser should I use?

The javascript code relies on functions implemented by the browser, however any modern browser should work. If you run into issues try a recent version of firefox.
The bookmarklet will probably not work on mobile.

## Does this site collect any data?

None of the data you enter leaves your device. This is a [static website](https://en.wikipedia.org/wiki/Static_web_page) hosted on cloudflare pages ([source code](https://github.com/ichthyoid/gardenv2)), so there is no server to send data to (however cloudflare collects some analytics).
The only script that runs is the [image creator](/js/bookmark.js) ([old version](/js/wrapped.js)).
You can also run everything [locally](/ao3/wrapped_usage/#running-locally).

## Contact

Got questions? Know someone who has any sense of graphic design? Contact me on [tumblr](https://www.tumblr.com/blog/minimum-underdrive).