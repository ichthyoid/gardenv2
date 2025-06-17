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

(translation: fuck fuck FUCK) some minor internet sleuthing revealed to me that this was either some migration bug or the database was terminally shitting the bed.
since I hadn't recently migrated, presumably the latter, again this is not great{{< super "[citation needed]" >}} but ultimately fixable.
I am a responsible human being{{< super "[CITATION NEEDED]" >}} who backs up their configs. this has been an interesting time, but swapping in a known good config will end it. now to simply start in back up and...

```bash
System.InvalidOperationException: The data is NULL at ordinal 1. This method can't be called on NULL values. Check using IsDBNull before calling.
```

uh oh

ok ok, lets do a reboot, maybe something else in the system isn't happy?

```bash
System.InvalidOperationException: The data is NULL at ordinal 1. This method can't be called on NULL values. Check using IsDBNull before calling.
```

uh oh uh oh uh oh

this... shouldn't be possible

like, with a new container and the old config, jellyfin is in the exact same state it was in about a months ago, when it worked?
ok next thought, maybe the recent jellyfin version upgrade is causing issues (ignoring the fact that it had been running just fine). trying 10.10.6...

```bash
System.InvalidOperationException: The data is NULL at ordinal 1. This method can't be called on NULL values. Check using IsDBNull before calling.
```

ok you know what? fuck this, we're rolling back to good ol' jellyfin 10.9! whatcha got for me?

```bash
System.InvalidOperationException: The data is NULL at ordinal 1. This method can't be called on NULL values. Check using IsDBNull before calling.
```

I don't know what I expected

# ok what if it is a migration issue?
the issue is from version 10.9.3 to 10.9.4 so reverting...

``` shell
[10:43:54] [INF] [1] Emby.Server.Implementations.ApplicationHost: Core startup complete
[10:43:54] [INF] [1] Main: Startup complete 0:00:03.926698
```

oh my omnissiah it works. just... without any of the library content.
because the permissions are incorrect!

so final report! the database had a missing migration and the instance had incorrect permissions for months, and were working fine until the disk full event

great

anywho I'm going to perform an exorcism on my server, toodles!