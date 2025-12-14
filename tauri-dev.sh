#!/bin/bash
# Clean snap environment variables that conflict with WebKit

unset LD_LIBRARY_PATH
unset GTK_PATH
unset GIO_MODULE_DIR
unset LOCPATH
unset GTK_IM_MODULE_FILE

# Remove snap paths from PATH
export PATH=$(echo "$PATH" | tr ':' '\n' | grep -v snap | tr '\n' ':' | sed 's/:$//')

exec yarn tauri dev
