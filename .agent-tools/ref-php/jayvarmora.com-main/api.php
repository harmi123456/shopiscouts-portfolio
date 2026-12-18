<?php
// include 'vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once "vendor/autoload.php";


function response($status = false,$message = "Something! want to wrong, Please try again.")
{
    echo json_encode([
        "status" => $status,
        "message" => $message
    ]);
    die;
}


if(isset($_POST['action']) && $_POST['action'] == 'send_mail'){
    $data = $_POST;
    
    // echo "<pre>";
    // print_r ($data);
    // echo "</pre>";
    // die;
    
    $subject = 'Jay varmora - Contact form';
    $name = isset($data['userName']) && !empty($data['userName']) ? $data['userName'] : null;
    $email = isset($data['userEmail']) && !empty($data['userEmail']) ? $data['userEmail'] : null;
    $contact_number = isset($data['phone_no']) && !empty($data['phone_no']) ? $data['phone_no'] : null;
    $message = isset($data['content']) && !empty($data['content']) ? $data['content'] : null;

    if($name && $email){
        try{
            $mail = new PHPMailer();
            $mail->IsMail();
            $mail->SMTPDebug = 2;
            // $mail->IsSmtp();
            // $mail->SMTPAuth = true;
            $mail->Host = 'smtp.gmail.com';
            $mail->Port = 587;
            $mail->Username = 'jayvarmora16@gmail.com';
            $mail->Password = 'qszaupjancvpahxg';
            $mail->SMTPSecure = 'TLS';
            $mail->setFrom('jayvarmora16@gmail.com','Jay Varmora');
            $mail->addAddress('jayvarmora16@gmail.com');

            $mail->IsHTML(true);
            $mail->Subject = $subject;
            $mail->Body = "
                <h3>{$subject} </h3>
                <br />
                
                <table class='table'>
                    <tr>
                        <td>
                            <strong>Name : </strong>
                                {$name}
                            </strong>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <strong>E-mail : </strong>
                            {$email}                        
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <strong>Contact No. : </strong>
                            {$contact_number}
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <strong>Message : </strong>
                            {$message}
                        </td>                        
                    </tr>
                </table>";
            
            $res = $mail->Send();
            header('Location:https://jayvarmora.com/');

            response(true, "Mail has been sent");
        } catch( \Exception $exception) {
            response(false, $exception->getMessage());
        }
    }
}

response();
