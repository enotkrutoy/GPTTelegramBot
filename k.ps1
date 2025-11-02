function Execute-PythonScript {
    param (
        [string]$pythonPath = "py",
        [string]$scriptContent
    )

    $tempFile = [System.IO.Path]::GetTempFileName() + ".py"
    try {
        Set-Content -Path $tempFile -Value $scriptContent -Encoding UTF8
        & $pythonPath $tempFile
    }
    finally {
        Remove-Item -Path $tempFile -Force
    }
}

$pythonScript = @'
import os

IGNORE_DIRS = {"venv", ".venv", "env", ".env"}
IGNORE_FILES = {"k.ps1", "knowledge.txt"}

def read_file_content(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()

def create_knowledge_file(root_dir, output_file, self_file):
    exclude_dirs = IGNORE_DIRS
    exclude_files = {self_file, output_file} | IGNORE_FILES
    
    with open(output_file, "w", encoding="utf-8") as knowledge_file:
        knowledge_file.write("Project directory structure:\n")
        visualize_directory_structure(root_dir, knowledge_file, exclude_dirs, exclude_files)

        for root, dirs, files in os.walk(root_dir):
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            for file_name in files:
                file_path = os.path.join(root, file_name)
                if file_name in exclude_files:
                    continue
                knowledge_file.write(f"\n# Start of file content: {file_path}\n")
                try:
                    content = read_file_content(file_path)
                    knowledge_file.write(content)
                except Exception as e:
                    knowledge_file.write(f"Error reading file {file_path}: {e}\n")
                knowledge_file.write(f"# End of file content: {file_path}\n")

def visualize_directory_structure(dir_path, knowledge_file, exclude_dirs, exclude_files, indent_level=0):
    items = os.listdir(dir_path)
    for item in items:
        item_path = os.path.join(dir_path, item)
        if item in exclude_dirs or item in exclude_files:
            continue
        knowledge_file.write("    " * indent_level + "|-- " + item + "\n")
        if os.path.isdir(item_path):
            visualize_directory_structure(item_path, knowledge_file, exclude_dirs, exclude_files, indent_level + 1)

def main():
    root_dir = os.getcwd()
    output_file = os.path.join(root_dir, "knowledge.txt")
    self_file = os.path.realpath(__file__)

    create_knowledge_file(root_dir, output_file, self_file)
    print(f"Knowledge file successfully created: {output_file}")

if __name__ == "__main__":
    main()
'@

$knowledgePath = "./knowledge.txt"

Remove-Item -Path $knowledgePath -Force -ErrorAction SilentlyContinue

Execute-PythonScript -scriptContent $pythonScript

Start-Sleep -Seconds 2

Notepad $knowledgePath

pause
#exit
