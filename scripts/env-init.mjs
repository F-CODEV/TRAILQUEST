#!/usr/bin/env node
// Creates the local environment file from its example, without overwriting it.
import { constants, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const project = process.argv[2] ?? '.';
try {
  copyFileSync(
    join(project, '.env.example'),
    join(project, '.env'),
    constants.COPYFILE_EXCL,
  );
  console.log('Local environment file created. Edit it with your own values.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('The local environment file already exists. Nothing changed.');
}
