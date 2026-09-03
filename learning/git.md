### Install Git
```sh
sudo apt update
sudo apt install -y git

git --version
```

### Git Commands
#### List local branches ####
`git branch`<br>

#### Delete local branch ####
`git branch -D branch-name`<br>

#### Create local branch ####
`git checkout -b branch-name`<br>

#### Keep in local but remove from remote repo for future commits ####
```sh
# Add address/ to .gitignore
echo "address/" >> .gitignore

git rm -r --cached address/

git commit -m "Remove address folder from tracking"

git push
```

```sh
git rev-parse HEAD^2
git reset --hard 
git push --force-with-lease origin staging
```