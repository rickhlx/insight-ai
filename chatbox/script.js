var d, h, m,
    i = 0;

async function postQuestion(question) {
  const response = await fetch('http://10.114.200.143:8000/question', {
    method: 'POST',
    mode: 'cors',
    headers: {"Content-type": "application/json"},
    body: JSON.stringify({ question: question })
  })
  return response.json();
}

// question = postQuestion("Who are you?")
//   .then((data) => {
//     console.log(data.answer); // JSON data parsed by `data.json()` call
//   });

$(window).load(function() {
  $('.messages-content').mCustomScrollbar();
  setTimeout(function() {
    initialMessage();
  }, 100);
});

function updateScrollbar() {
  $('.messages-content').mCustomScrollbar("update").mCustomScrollbar('scrollTo', 'bottom', {
    scrollInertia: 10,
    timeout: 0
  });
}

function setDate(){
  d = new Date()
  if (m != d.getMinutes()) {
    m = d.getMinutes();
    $('<div class="timestamp">' + d.getHours() + ':' + m + '</div>').appendTo($('.message:last'));
  }
}

function insertMessage() {
  msg = $('.message-input').val();
  if ($.trim(msg) == '') {
    return false;
  }
  $('<div class="message message-personal">' + msg + '</div>').appendTo($('.mCSB_container')).addClass('new');
  setDate();
  $('.message-input').val(null);
  updateScrollbar();
  postQuestion(msg)
  .then((data) =>
    replyMessage(data.answer)
  )
}

$('.message-submit').click(function() {
  insertMessage();
});

$(window).on('keydown', function(e) {
  if (e.which == 13) {
    insertMessage();
    return false;
  }
})

function initialMessage() {
  if ($('.message-input').val() != '') {
    return false;
  }
  $('<div class="message loading new"><figure class="avatar"><img src="solomon.png" /></figure><span></span></div>').appendTo($('.mCSB_container'));
  updateScrollbar();
  setTimeout(function() {
    $('.message.loading').remove();
    $('<div class="message new"><figure class="avatar"><img src="solomon.png" /></figure>' + "Hi there, ask me anything you\'d like to know" + '</div>').appendTo($('.mCSB_container')).addClass('new');
    setDate();
    updateScrollbar();
  }, 1000 + (Math.random() * 20) * 100);
}

function replyMessage(answer) {
  if ($('.message-input').val() != '') {
    return false;
  }
  $('<div class="message loading new"><figure class="avatar"><img src="solomon.png" /></figure><span></span></div>').appendTo($('.mCSB_container'));
  updateScrollbar();
  setTimeout(function() {
    $('.message.loading').remove();
    $('<div class="message new"><figure class="avatar"><img src="solomon.png" /></figure>' + answer + '</div>').appendTo($('.mCSB_container')).addClass('new');
    setDate();
    updateScrollbar();
  }, 1000 + (Math.random() * 20) * 100);
}