---
date: {{ time.Now | time.Format "2006-01-02" }}
title: {{ replace .File.ContentBaseName "-" " " | title }}
draft: true
author:
 - Max
---
