#!/usr/bin/env python3
"""Publish the test branch to johnshawler.com/band/test/ (the real game at /band/ is not touched).

    python3 publish-test.py "What changed" ["extra commit message paragraph" ...]

Builds the test page, checks the script parses, commits and pushes the test branch, deploys the test page's Worker, then
waits until the address serves exactly this build.
"""
import os, subprocess, sys, time, urllib.request
from release import HERE, build, git, read

URL, PAGE = 'https://johnshawler.com/band/test/', os.path.join('deploy', 'test-page', 'src', 'page.html')


def live():
    try:
        req = urllib.request.Request(f'{URL}?n={time.time_ns()}', headers={'User-Agent': 'release-check'})
        return urllib.request.urlopen(req, timeout=20).read().decode('utf-8')
    except OSError:
        return ''


def main():
    if len(sys.argv) < 2 or not sys.argv[1].strip():
        sys.exit(__doc__)
    if git('branch', '--show-current') != 'test':
        sys.exit('Switch to the test branch first: git switch test')
    git('fetch', '-q', 'origin', 'test')
    if int(git('rev-list', '--count', 'HEAD..origin/test')):
        sys.exit('GitHub has newer work on the test branch. Run "git pull" first, then publish again.')
    build(PAGE, 'test')
    if git('status', '--porcelain'):
        git('add', '-A')
        git('commit', '-q', '-m', sys.argv[1].strip(), *[a for p in sys.argv[2:] for a in ('-m', p)])
    git('push', '-q', 'origin', 'HEAD:test')
    subprocess.run(['npx', '-y', 'wrangler@latest', 'deploy'], cwd=os.path.join(HERE, 'deploy', 'test-page'), check=True, stdout=subprocess.DEVNULL)
    want, start = read(os.path.join(HERE, PAGE)), time.time()
    while live() != want:
        if time.time() - start > 120:
            sys.exit('Deployed, but the address still serves an older build after 2 minutes.')
        time.sleep(3)
    print(f'Live at {URL} ({time.time() - start:.0f}s)')


if __name__ == '__main__':
    main()
