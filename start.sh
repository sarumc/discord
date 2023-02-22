if [ -f "node_modules" ]
then
    npm install

    if test $? -eq 0
    then
        npm start
    fi
else
then
    npm start
fi