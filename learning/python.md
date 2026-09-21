### Python Install ###
```sh
sudo apt update
sudo apt install python3 python3-pip -y
sudo apt install python3.14-venv

python3 --version
pip3 --version
```

### Prepare venv ###
```sh
python -m venv venv
```
```sh
# Linux
source ./venv/bin/activate

# Windows (Command Prompt)
venv\Scripts\activate

# Windows (Powershell)
venv\Scripts\Activate.ps1

# Windows (Git bash)
source venv/Scripts/activate
```

```sh
# Linux
deactivate

# Windows
deactivate
```

```sh
# Install from requirements.txt file
pip install -r requirements.txt

# Save dependencies
pip freeze > requirements.txt
```

### Start server on specific directory ###
```sh
python -m http.server 8092
```