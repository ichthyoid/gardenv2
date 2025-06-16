---
date: 2025-06-15
title: Jellyfin Adventures
draft: false
author:
  - Max
---
# Jellyfin Adventures
Listen, listen. Jellyfin is great! it's been super reliable! tragically however, it will not save you from being really really really stupid :(
(or from the malevolent spirits that apparently reside in my computer, more on that later)

```bash
Filesystem      Size  Used Avail Use% Mounted on
udev            7.7G     0  7.7G   0% /dev
tmpfs           1.6G  4.1M  1.6G   1% /run
/dev/nvme0n1p2  915G  915G  0G  100% /
```

this is bad{{< super "\[citation needed\]" >}}, and for utterly unfathomable reasons jellyfin wasn't particularly happy, giving me this lovely error:

```bash
System.InvalidOperationException: The data is NULL at ordinal 1. This method can't be called on NULL values. Check using IsDBNull before calling.
```

(translation: fuck fuck FUCK) some minor internet sleuthing revealed to me that this was either some migration bug or the database was