---
title: Wrapped Usage
date: 2026-12-19
author:
 - Max
tags:
 - tech
 - ao3
---
# Basic usage
## Bookmarklet
1. Copy the full bookmarklet [javascript code](/js/bookmarklet.js) into the URL of a new bookmark.
2. Go to https://archiveofourown.org/users/(your-username)/readings.
3. Click the bookmark you've created to read the contents of that page of your history and take you to the next page.
4. Continue clicking the bookmark until you've gone **past** the last page of history you want to record.
5. Paste the contents of your clipboard into [ao3 wrapped](/ao3/bookmark) or a text file.

You can click the bookmark on a page you've already read or read a new page to paste the data into your clipboard again.

{{< md-blockquote type="warning" >}}
Closing the tab or your browser will lose all data immediately! Save your data to a text file!
{{< /md-blockquote >}}

## Image creator
1. Go to [ao3 wrapped](/ao3/bookmark).
2. Type in a year to filter by year (optional).
3. Paste in your data from the bookmarklet.
4. Paste in your aliases (optional).
5. Click calculate.

{{< md-blockquote type="warning" >}}
This website does not save your data! Closing the tab or your browser will lose all the data you've input and all images! Right click -> Save Image As to download your images!
{{< /md-blockquote >}}

## Limitations
The bookmarklet uses data from your ao3 history pages, which do not list if you actually read the works.
You can set works as "Marked for Later" to exclude them from statistics without removing them from your history.

Works are listed by the last date you visited them. For example if you read a work in 2025 and again in 2026, it will no longer show up in your statistics for 2025.

# Advanced topics
## Data format
The data copied to your clipboard is in tab-separated-value (.tsv) format. Columns are separated by tabs and rows are separated by newline characters. Fields with multiple values (e.g. tags) are separated by commas.

The first row contains a header, by default the columns are: id, title, author, fandom, posted_day, posted_month, posted_year, rating, warnings, categories, status, relationships, characters, freeform, summary, series_num, series_name, language, words, current_chapters, total_chapters, comments, kudos, bookmarks, hits, marked_for_later, visit_day, visit_month, visit_year, updates, visits.

If you already have data from a different source, you can rename the necessary columns (order does not matter).
The columns required to create the graphics are:
- author: work authors (split by comma)
- title: work title
- words: number of words
- rating: content rating
- fandom: fandom tags (split by comma)
- relationships: relationship tags (split by comma)
- characters: character tags (split by comma)
- freeform: freeform tags (split by comma)

## Aliases
Aliases allow you to change the displayed names of tags, or to group multiple tags under the same name (similar to tag synonyms).
Alias data is formatted as a .tsv like the main data input. The first column is the name of the data column to apply changes to, the second column is the new value name, and any subsequent columns are the values to change

For example:

{{< textarea text="fandom	Life is Strange	Life is Strange (Video Games 2015 2017 2024)	Life is Strange (Video Games 2015 2017 2024 2026)	Life Is Strange	Life is Strange (Video Game){newline}characters	Max Caulfield	Maxine \"Max\" Caulfield{newline}relationships	Max Caulfield/Amanda Thomas	Maxine \"Max\" Caulfield/Amanda Thomas" >}}


will group multiple variations of the Life is Strange fandom tag and shorten Max's character and relationship tags. (multiple instances of the same tag alias will be counted once)

## Alternate data sources
Flamebyrd also has a [bookmarklet](https://random.fangirling.net/scripts/ao3_works_stats/) for exporting AO3 history.
Any tool that exports to a spreadsheet compatible format will work.
You will need to rename the columns to match the [data format](#data-format).
Fields with multiple values must to be split by commas without spaces, e.g. "tag1,tag2" not "tag1, tag2".
Delete any unnecessary columns, depending on the tool the `summary` column may include line breaks which will break data input.
Finally export as a .tsv file.

## Running locally

1. Install [nodejs and npm](https://nodejs.org/en/download).
2. Clone files from the [github repository](https://github.com/ichthyoid/bookmark) ([old version](https://github.com/ichthyoid/AO3_wrapped)). If you do not have git installed you can also download the files by clicking Code -> Download ZIP
3. Run `npx http-server`

## Additional statistics with jupyter notebook

(coming "soon")