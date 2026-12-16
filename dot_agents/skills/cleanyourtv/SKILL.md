---
name: cleanyourtv
description: Set up CleanYourTV on your Android TV or Google TV using its upstream workflow.
argument-hint: "[TV model]"
disable-model-invocation: true
---

Use the installed CleanYourTV files in `/home/cbosle/.local/share/cleanyourtv`. Read [PROMPT.md](/home/cbosle/.local/share/cleanyourtv/PROMPT.md) and use the bundled tools and launcher from that directory.

The TV model is `$ARGUMENTS`. If no model was given, ask for it first. Confirm the target device and which changes the user wants before changing the TV. Follow the upstream backup and restore steps for any approved changes.

For launcher builds, set `JAVA_HOME=/home/cbosle/.local/share/cleanyourtv/.jdk-17` and `ANDROID_HOME=/home/cbosle/Android/Sdk` on the build command. Use the installed `tools/venv` for the Python tools.
